import re
from uuid import uuid4

from sqlalchemy.orm import Session

from app.config import Settings
from app.models import AutoLabelRule, KnowledgeBase
from app.schemas import AnalysisResult
from app.services.local_ml import analyze_paralinguistics, get_local_ml_engine
from app.taxonomy import get_category_by_code


class AnalyzerConfigError(RuntimeError):
    """Raised when local ML model artifacts are missing."""


class AnalyzerServiceError(RuntimeError):
    """Raised when local ML inference fails."""


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.strip().lower())


def normalize_for_exact_rule(text: str) -> str:
    """Normalisasi teks untuk pencocokan exact rule (case-insensitive, spasi & kutip tepi rapi)."""
    cleaned = re.sub(r"\s+", " ", text.strip().lower())
    return cleaned.strip("\"'`“”‘’ ")


def _normalize_keyword(keyword: str) -> str:
    cleaned = re.sub(r"\s+", " ", keyword.strip().lower())
    return cleaned.strip("\"'`.,;:!?()[]{}")


def _find_exact_substring(original_text: str, pattern: str) -> str:
    match = re.search(re.escape(pattern), original_text, flags=re.IGNORECASE)
    return match.group(0) if match else pattern


def _match_single_term(original_text: str, normalized_text: str, term: str) -> str | None:
    cleaned = term.strip().lower()
    if not cleaned:
        return None
    # Jika berupa kata alfanumerik, gunakan batas kata agar tidak cocok potongan kata
    if re.search(r"[a-z0-9]", cleaned):
        regex = re.compile(rf"(?<!\w){re.escape(cleaned)}(?!\w)", flags=re.IGNORECASE)
        match = regex.search(original_text)
        return match.group(0) if match else None
    # Jika berupa emoji atau simbol tanda baca (mis. 🙂, 🙃, !!!)
    if cleaned in normalized_text:
        return term.strip()
    return None


def match_phrase_combo_rule(original_text: str, pattern: str) -> list[str] | None:
    """
    Mencocokkan aturan kombinasi frasa:
      - Pisahkan klausa wajib dengan `+` (semua klausa wajib muncul).
      - Di dalam tiap klausa, alternatif dipisahkan dengan `|` (salah satu wajib muncul).
    Contoh: "keren banget + baru datang|dateng|telat"
    Mengembalikan daftar frasa yang cocok untuk di-highlight di UI, atau None jika tidak cocok.
    """
    normalized = _normalize_text(original_text)
    clauses = [c.strip() for c in pattern.split("+") if c.strip()]
    if not clauses:
        return None

    matched_tokens: list[str] = []
    for clause in clauses:
        alternatives = [alt.strip() for alt in clause.split("|") if alt.strip()]
        clause_hit = None
        for alt in alternatives:
            hit = _match_single_term(original_text, normalized, alt)
            if hit:
                clause_hit = hit
                break
        if clause_hit is None:
            return None
        matched_tokens.append(clause_hit)

    return list(dict.fromkeys(matched_tokens))


def _match_auto_label_rule(
    original_text: str,
    exact_rules: list[AutoLabelRule],
    combo_rules: list[AutoLabelRule],
) -> tuple[AutoLabelRule, list[str]] | None:
    norm_exact = normalize_for_exact_rule(original_text)
    if not norm_exact:
        return None

    # Prioritas 1a: Exact match
    for rule in exact_rules:
        if normalize_for_exact_rule(rule.pattern) == norm_exact:
            return rule, [original_text]

    # Prioritas 1b: Phrase combo match (sudah diurutkan dari paling spesifik)
    for rule in combo_rules:
        hits = match_phrase_combo_rule(original_text, rule.pattern)
        if hits:
            return rule, hits

    return None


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
    Mesin analisis lokal ASIK! / PragmaLens (tanpa Gemini API):
      1. Cek aturan Auto-Label 2-Lapis aktif (Exact -> Phrase Combo) yang dikurasi peneliti.
      2. Cek kecocokan persis pada Knowledge Base yang sudah diverifikasi peneliti.
      3. Jalankan model lokal (IndoBERTweet -> IndoBERT -> TF-IDF) untuk memahami konteks penuh.
      4. Perkaya hasil dengan kata kunci pendukung + analisis paralinguistik (Capslock, Emoji, Partikel).
    """

    def __init__(self, settings: Settings, db: Session) -> None:
        self._settings = settings
        self._db = db

    def analyze_texts(self, texts: list[str]) -> list[AnalysisResult]:
        active_rules = (
            self._db.query(AutoLabelRule)
            .filter(AutoLabelRule.is_active.is_(True))
            .all()
        )
        exact_rules = [r for r in active_rules if r.rule_type == "exact"]
        combo_rules = sorted(
            (r for r in active_rules if r.rule_type == "phrase_combo"),
            key=lambda r: (len(r.pattern.split("+")), len(r.pattern)),
            reverse=True,
        )

        kb_entries = self._db.query(KnowledgeBase).all()
        final_results: dict[int, AnalysisResult] = {}
        pending_for_ml: list[tuple[int, str]] = []

        db_touched = False
        for idx, original_text in enumerate(texts):
            # 1. Cek Auto-Label Rules 2-Lapis (Exact -> Phrase Combo)
            rule_match = _match_auto_label_rule(original_text, exact_rules, combo_rules)
            if rule_match is not None:
                matched_rule, matched_phrases = rule_match
                matched_rule.hit_count += 1
                db_touched = True
                cat = get_category_by_code(matched_rule.category_code)
                para = analyze_paralinguistics(original_text)
                rule_label = (
                    "kecocokan kalimat persis"
                    if matched_rule.rule_type == "exact"
                    else f"pola frasa terkurasi ({matched_rule.pattern})"
                )
                reasoning_parts = [
                    f"Auto-Label Terkurasi: cocok dengan {rule_label} "
                    f"untuk kategori [{cat.code}] {cat.category_name}."
                ]
                if matched_rule.note:
                    reasoning_parts.append(matched_rule.note.rstrip(".") + ".")
                if para.notes:
                    reasoning_parts.append("Catatan paralinguistik: " + "; ".join(para.notes) + ".")

                combined_kw = list(dict.fromkeys([*matched_phrases, *para.highlighted_tokens]))[:5]
                final_results[idx] = AnalysisResult(
                    id=str(uuid4()),
                    original_text=original_text,
                    main_category=cat.main_category,
                    category_code=cat.code,
                    category_name=cat.category_name,
                    detection_source="auto_label",
                    detected_keywords=combined_kw,
                    highlighted_phrases=matched_phrases,
                    confidence_score=98 if matched_rule.rule_type == "exact" else 95,
                    reasoning=" ".join(reasoning_parts),
                )
                continue

            # 2. Cek kecocokan persis (exact match) di Knowledge Base terverifikasi
            exact_entry = _find_exact_verified_kb(original_text, kb_entries)
            if exact_entry is not None:
                exact_entry.frequency += 1
                db_touched = True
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

        if db_touched:
            self._db.commit()

        # 3. Klasifikasi kontekstual menggunakan model lokal (IndoBERTweet / fallback lokal)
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
