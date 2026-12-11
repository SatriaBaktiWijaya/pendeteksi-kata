import re
from uuid import uuid4

from google import genai
from google.genai import types
from sqlalchemy.orm import Session

from app.config import Settings
from app.models import KnowledgeBase
from app.prompts import PRAGMALENS_TELKOM_SYSTEM_PROMPT, build_secure_user_prompt
from app.schemas import AnalysisResult, GeminiBatchResponse
from app.taxonomy import get_category_by_code


class AnalyzerConfigError(RuntimeError):
    """Raised when required Gemini configuration is missing."""


class AnalyzerServiceError(RuntimeError):
    """Raised when Gemini analysis fails or returns invalid output."""


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def _normalize_keyword(keyword: str) -> str:
    cleaned = re.sub(r"\s+", " ", keyword.strip().lower())
    return cleaned.strip("\"'`.,;:!?()[]{}")


def _find_exact_substring(original_text: str, pattern: str) -> str:
    match = re.search(re.escape(pattern), original_text, flags=re.IGNORECASE)
    return match.group(0) if match else pattern


def _match_in_knowledge_base(
    original_text: str,
    entries: list[KnowledgeBase],
) -> tuple[KnowledgeBase, list[str]] | None:
    normalized = _normalize_text(original_text)
    if not normalized or not entries:
        return None

    matched_entries: list[KnowledgeBase] = []
    for entry in entries:
        pattern = _normalize_keyword(entry.keyword_or_pattern)
        if len(pattern) < 2:
            continue

        if normalized == pattern:
            return entry, [original_text]

        regex = re.compile(rf"(?<!\w){re.escape(pattern)}(?!\w)", flags=re.IGNORECASE)
        if regex.search(normalized):
            matched_entries.append(entry)

    if not matched_entries:
        return None

    # Prioritaskan pola yang lebih spesifik (lebih panjang), terverifikasi, lalu frekuensi tertinggi
    matched_entries.sort(
        key=lambda item: (
            item.source == "dataset",
            item.is_verified,
            len(item.keyword_or_pattern),
            item.frequency,
        ),
        reverse=True,
    )
    best = matched_entries[0]

    # Kumpulkan semua keyword yang cocok pada kategori pemenang
    same_category_matches = [
        item.keyword_or_pattern
        for item in matched_entries
        if item.category_code == best.category_code
    ]
    deduped_keywords = list(dict.fromkeys(same_category_matches))[:5]
    return best, deduped_keywords


class HybridPragmaLensAnalyzer:
    def __init__(self, settings: Settings, db: Session) -> None:
        self._settings = settings
        self._db = db

    def analyze_texts(self, texts: list[str]) -> list[AnalysisResult]:
        kb_entries = self._db.query(KnowledgeBase).all()
        final_results: dict[int, AnalysisResult] = {}
        unmatched_for_ai: list[tuple[int, str]] = []

        # 1. Tahap Dataset-First (cek knowledge_base)
        kb_touched = False
        for idx, original_text in enumerate(texts):
            match = _match_in_knowledge_base(original_text, kb_entries)
            if match is not None:
                entry, matched_keywords = match
                entry.frequency += 1
                kb_touched = True

                cat = get_category_by_code(entry.category_code)
                highlighted = [
                    _find_exact_substring(original_text, kw) for kw in matched_keywords
                ]
                confidence = 95 if entry.is_verified else 88

                final_results[idx] = AnalysisResult(
                    id=str(uuid4()),
                    original_text=original_text,
                    main_category=cat.main_category,
                    category_code=cat.code,
                    category_name=cat.category_name,
                    detection_source="dataset",
                    detected_keywords=matched_keywords,
                    highlighted_phrases=list(dict.fromkeys(highlighted)),
                    confidence_score=confidence,
                    reasoning=(
                        f"Terdeteksi langsung dari kamus knowledge_base (sumber: {entry.source}) "
                        f"melalui kecocokan pola '{entry.keyword_or_pattern}' pada kategori {cat.category_name}."
                    ),
                )
            else:
                unmatched_for_ai.append((idx, original_text))

        if kb_touched:
            self._db.commit()

        # 2. Tahap AI Fallback + Auto-Learning ke knowledge_base
        if unmatched_for_ai:
            ai_results = self._analyze_with_gemini(unmatched_for_ai)
            final_results.update(ai_results)

        return [final_results[idx] for idx in range(len(texts))]

    def _analyze_with_gemini(
        self,
        indexed_texts: list[tuple[int, str]],
    ) -> dict[int, AnalysisResult]:
        if not self._settings.gemini_api_key or self._settings.gemini_api_key == "your_api_key_here":
            raise AnalyzerConfigError(
                "Teks tidak ditemukan di knowledge_base dan GEMINI_API_KEY belum dikonfigurasi. "
                "Salin backend/.env.example ke backend/.env lalu isi API key Gemini Anda."
            )

        client = genai.Client(api_key=self._settings.gemini_api_key)

        try:
            response = client.models.generate_content(
                model=self._settings.gemini_model,
                contents=build_secure_user_prompt(indexed_texts),
                config=types.GenerateContentConfig(
                    system_instruction=PRAGMALENS_TELKOM_SYSTEM_PROMPT,
                    response_mime_type="application/json",
                    response_schema=GeminiBatchResponse,
                    temperature=0.2,
                ),
            )
        except Exception as exc:
            raise AnalyzerServiceError(f"Gagal memanggil Gemini API: {exc}") from exc

        parsed_batch = self._parse_response(response)
        items_by_index = {item.index: item for item in parsed_batch.results}

        if len(items_by_index) != len(indexed_texts):
            if len(parsed_batch.results) == len(indexed_texts):
                items_by_index = {
                    orig_idx: item
                    for (orig_idx, _), item in zip(indexed_texts, parsed_batch.results)
                }
            else:
                raise AnalyzerServiceError(
                    f"Jumlah hasil dari Gemini ({len(parsed_batch.results)}) tidak sesuai "
                    f"dengan jumlah teks yang dianalisis ({len(indexed_texts)})."
                )

        results: dict[int, AnalysisResult] = {}
        for orig_idx, original_text in indexed_texts:
            item = items_by_index.get(orig_idx)
            if item is None:
                raise AnalyzerServiceError(f"Hasil analisis AI untuk indeks {orig_idx} tidak ditemukan.")

            cat = get_category_by_code(item.category_code)
            cleaned_keywords = list(
                dict.fromkeys(
                    kw for kw in (_normalize_keyword(k) for k in item.detected_keywords) if len(kw) >= 2
                )
            )
            cleaned_phrases = list(
                dict.fromkeys(p.strip() for p in item.highlighted_phrases if p.strip())
            )

            # Auto-learn kosakata baru ke knowledge_base (source='ai_learned', is_verified=False)
            self._persist_ai_learned_keywords(cleaned_keywords, cat.code, cat.main_category, cat.category_name)

            results[orig_idx] = AnalysisResult(
                id=str(uuid4()),
                original_text=original_text,
                main_category=cat.main_category,
                category_code=cat.code,
                category_name=cat.category_name,
                detection_source="ai_learned",
                detected_keywords=cleaned_keywords,
                highlighted_phrases=cleaned_phrases,
                confidence_score=max(0, min(100, item.confidence_score)),
                reasoning=item.reasoning.strip(),
            )

        self._db.commit()
        return results

    def _persist_ai_learned_keywords(
        self,
        keywords: list[str],
        category_code: int,
        main_category: str,
        category_name: str,
    ) -> None:
        for keyword in keywords[:3]:
            trimmed = keyword[:255]
            existing = (
                self._db.query(KnowledgeBase)
                .filter(KnowledgeBase.keyword_or_pattern == trimmed)
                .first()
            )
            if existing:
                existing.frequency += 1
            else:
                self._db.add(
                    KnowledgeBase(
                        keyword_or_pattern=trimmed,
                        main_category=main_category,
                        category_code=category_code,
                        category_name=category_name,
                        source="ai_learned",
                        is_verified=False,
                        frequency=1,
                    )
                )

    @staticmethod
    def _parse_response(response: types.GenerateContentResponse) -> GeminiBatchResponse:
        if isinstance(response.parsed, GeminiBatchResponse):
            return response.parsed

        if response.parsed is not None:
            return GeminiBatchResponse.model_validate(response.parsed)

        if response.text:
            return GeminiBatchResponse.model_validate_json(response.text)

        raise AnalyzerServiceError("Gemini API mengembalikan respons kosong.")
