import re
from uuid import uuid4

from sqlalchemy.orm import Session

from app.config import Settings
from app.models import KnowledgeBase
from app.schemas import AnalysisResult
from app.services.local_ml import analyze_paralinguistics, get_local_ml_engine
from app.taxonomy import get_category_by_code


class AnalyzerConfigError(RuntimeError):
    """Raised when local ML model artifacts are missing."""


class AnalyzerServiceError(RuntimeError):
    """Raised when local ML inference fails."""


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def _normalize_keyword(keyword: str) -> str:
    cleaned = re.sub(r"\s+", " ", keyword.strip().lower())
    return cleaned.strip("\"'`.,;:!?()[]{}")


def _find_exact_substring(original_text: str, pattern: str) -> str:
    match = re.search(re.escape(pattern), original_text, flags=re.IGNORECASE)
    return match.group(0) if match else pattern


def _find_exact_verified_kb(
    original_text: str,
    entries: list[KnowledgeBase],
) -> KnowledgeBase | None:
    """Jika peneliti memverifikasi secara persis teks/frasa penuh di KB, hormati label tersebut."""
    normalized = _normalize_text(original_text)
    if not normalized or not entries:
        return None

    for entry in entries:
        if not entry.is_verified:
            continue
        pattern = _normalize_keyword(entry.keyword_or_pattern)
        if len(pattern) >= 2 and normalized == pattern:
            return entry
    return None


def _extract_matching_kb_keywords(
    original_text: str,
    entries: list[KnowledgeBase],
    target_category_code: int,
    max_items: int = 4,
) -> list[str]:
    """Cari kata kunci dari KB yang muncul di teks untuk mendukung highlight UI."""
    normalized = _normalize_text(original_text)
    if not normalized or not entries:
        return []

    matched_same_cat: list[KnowledgeBase] = []
    for entry in entries:
        if entry.category_code != target_category_code:
            continue
        pattern = _normalize_keyword(entry.keyword_or_pattern)
        if len(pattern) < 3:
            continue
        if re.search(rf"(?<!\w){re.escape(pattern)}(?!\w)", normalized):
            matched_same_cat.append(entry)

    matched_same_cat.sort(
        key=lambda item: (item.is_verified, len(item.keyword_or_pattern), item.frequency),
        reverse=True,
    )
    return list(dict.fromkeys(item.keyword_or_pattern for item in matched_same_cat))[:max_items]


class HybridPragmaLensAnalyzer:
    """
    Mesin analisis lokal PragmaLens (tanpa Gemini API):
      1. Cek kecocokan persis pada Knowledge Base yang sudah diverifikasi peneliti.
      2. Jalankan model lokal (IndoBERTweet -> IndoBERT -> TF-IDF) untuk memahami konteks penuh.
      3. Perkaya hasil dengan kata kunci pendukung + analisis paralinguistik (Capslock, Emoji, Partikel).
    """

    def __init__(self, settings: Settings, db: Session) -> None:
        self._settings = settings
        self._db = db

    def analyze_texts(self, texts: list[str]) -> list[AnalysisResult]:
        kb_entries = self._db.query(KnowledgeBase).all()
        final_results: dict[int, AnalysisResult] = {}
        pending_for_ml: list[tuple[int, str]] = []

        # 1. Override hanya jika ada kecocokan persis (exact match) yang sudah diverifikasi peneliti
        kb_touched = False
        for idx, original_text in enumerate(texts):
            exact_entry = _find_exact_verified_kb(original_text, kb_entries)
            if exact_entry is not None:
                exact_entry.frequency += 1
                kb_touched = True
                cat = get_category_by_code(exact_entry.category_code)
                para = analyze_paralinguistics(original_text)
                reasoning_parts = [
                    f"Cocok persis dengan entri terverifikasi di Knowledge Base ({exact_entry.source}) "
                    f"untuk kategori {cat.category_name}."
                ]
                if para.notes:
                    reasoning_parts.append("Catatan paralinguistik: " + "; ".join(para.notes) + ".")

                final_results[idx] = AnalysisResult(
                    id=str(uuid4()),
                    original_text=original_text,
                    main_category=cat.main_category,
                    category_code=cat.code,
                    category_name=cat.category_name,
                    detection_source="dataset",
                    detected_keywords=[exact_entry.keyword_or_pattern],
                    highlighted_phrases=[original_text],
                    confidence_score=98,
                    reasoning=" ".join(reasoning_parts),
                )
            else:
                pending_for_ml.append((idx, original_text))

        if kb_touched:
            self._db.commit()

        # 2. Klasifikasi kontekstual menggunakan model lokal (IndoBERTweet / fallback lokal)
        if pending_for_ml:
            try:
                engine = get_local_ml_engine()
                ml_preds = engine.predict_batch([text for _, text in pending_for_ml])
            except FileNotFoundError as exc:
                raise AnalyzerConfigError(str(exc)) from exc
            except Exception as exc:
                raise AnalyzerServiceError(f"Gagal menjalankan inferensi model lokal: {exc}") from exc

            for (orig_idx, original_text), pred in zip(pending_for_ml, ml_preds):
                cat = get_category_by_code(pred.category_code)
                kb_keywords = _extract_matching_kb_keywords(original_text, kb_entries, cat.code)
                para = analyze_paralinguistics(original_text)

                combined_keywords = list(dict.fromkeys([*kb_keywords, *para.highlighted_tokens]))[:5]
                highlighted = list(
                    dict.fromkeys(_find_exact_substring(original_text, kw) for kw in combined_keywords)
                )

                # Susun penalaran yang transparan & informatif (Top-3 + Paralinguistik)
                runners_up = [
                    f"{name} ({pct:.0f}%)" for code, name, pct in pred.top3[1:] if pct >= 3.0
                ]
                reasoning_parts = [
                    f"Diklasifikasikan oleh model lokal {pred.model_label} "
                    f"sebagai [{cat.code}] {cat.category_name} ({cat.main_category}) "
                    f"dengan tingkat keyakinan {pred.confidence_score}%."
                ]
                if runners_up:
                    reasoning_parts.append(f"Alternatif terdekat: {', '.join(runners_up)}.")
                if para.notes:
                    reasoning_parts.append("Catatan paralinguistik: " + "; ".join(para.notes) + ".")

                final_results[orig_idx] = AnalysisResult(
                    id=str(uuid4()),
                    original_text=original_text,
                    main_category=cat.main_category,
                    category_code=cat.code,
                    category_name=cat.category_name,
                    detection_source="ai_learned",
                    detected_keywords=combined_keywords,
                    highlighted_phrases=highlighted,
                    confidence_score=pred.confidence_score,
                    reasoning=" ".join(reasoning_parts),
                )

        return [final_results[idx] for idx in range(len(texts))]
