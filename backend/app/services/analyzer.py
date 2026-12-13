from collections import Counter
from dataclasses import dataclass
import re
import threading
import time
from uuid import uuid4

from sqlalchemy.orm import Session

from app.config import Settings
from app.models import AutoLabelRule, KnowledgeBase
from app.schemas import AnalysisResult, TopPredictionItem
from app.services.local_ml import analyze_paralinguistics, get_local_ml_engine
from app.taxonomy import get_category_by_code


class AnalyzerConfigError(RuntimeError):
    """Raised when local ML model artifacts are missing."""


class AnalyzerServiceError(RuntimeError):
    """Raised when local ML inference fails."""


@dataclass(frozen=True)
class CachedRule:
    id: int
    rule_type: str
    pattern: str
    category_code: int
    note: str | None


@dataclass(frozen=True)
class CachedKBEntry:
    id: int
    keyword_or_pattern: str
    category_code: int
    source: str
    is_verified: bool
    frequency: int


@dataclass
class _AnalyzerCacheSnapshot:
    loaded_at: float
    exact_rules_map: dict[str, CachedRule]
    combo_rules: list[CachedRule]
    kb_exact_map: dict[str, CachedKBEntry]
    kb_by_category: dict[int, list[tuple[str, str]]]


_CACHE_TTL_SECONDS = 120.0
_CACHE_LOCK = threading.Lock()
_CACHE_SNAPSHOT: _AnalyzerCacheSnapshot | None = None


def invalidate_analyzer_cache() -> None:
    """Paksa reload cache KB & Auto-Label Rules pada request analisis berikutnya."""
    global _CACHE_SNAPSHOT
    with _CACHE_LOCK:
        _CACHE_SNAPSHOT = None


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


def _load_cache_snapshot(db: Session) -> _AnalyzerCacheSnapshot:
    global _CACHE_SNAPSHOT
    now = time.monotonic()
    with _CACHE_LOCK:
        if _CACHE_SNAPSHOT is not None and (now - _CACHE_SNAPSHOT.loaded_at) < _CACHE_TTL_SECONDS:
            return _CACHE_SNAPSHOT

    # Query ringan dari Supabase/SQLite hanya sekali per 120 detik (atau setelah invalidasi)
    active_rules = (
        db.query(
            AutoLabelRule.id,
            AutoLabelRule.rule_type,
            AutoLabelRule.pattern,
            AutoLabelRule.category_code,
            AutoLabelRule.note,
        )
        .filter(AutoLabelRule.is_active.is_(True))
        .all()
    )

    exact_rules_map: dict[str, CachedRule] = {}
    combo_rules: list[CachedRule] = []
    for r_id, r_type, r_pattern, r_code, r_note in active_rules:
        item = CachedRule(
            id=int(r_id),
            rule_type=str(r_type),
            pattern=str(r_pattern),
            category_code=int(r_code),
            note=r_note,
        )
        if item.rule_type == "exact":
            key = normalize_for_exact_rule(item.pattern)
            if key:
                exact_rules_map[key] = item
        else:
            combo_rules.append(item)

    combo_rules.sort(key=lambda r: (len(r.pattern.split("+")), len(r.pattern)), reverse=True)

    kb_rows = (
        db.query(
            KnowledgeBase.id,
            KnowledgeBase.keyword_or_pattern,
            KnowledgeBase.category_code,
            KnowledgeBase.source,
            KnowledgeBase.is_verified,
            KnowledgeBase.frequency,
        )
        .all()
    )

    kb_exact_map: dict[str, CachedKBEntry] = {}
    kb_grouped_raw: dict[int, list[tuple[bool, int, int, str, str]]] = {}

    for k_id, k_pat, k_code, k_src, k_ver, k_freq in kb_rows:
        pat_str = str(k_pat)
        norm_kw = _normalize_keyword(pat_str)
        if k_ver and len(norm_kw) >= 2:
            kb_exact_map[norm_kw] = CachedKBEntry(
                id=int(k_id),
                keyword_or_pattern=pat_str,
                category_code=int(k_code),
                source=str(k_src),
                is_verified=bool(k_ver),
                frequency=int(k_freq),
            )
        if len(norm_kw) >= 3:
            kb_grouped_raw.setdefault(int(k_code), []).append(
                (bool(k_ver), len(pat_str), int(k_freq), norm_kw, pat_str)
            )

    kb_by_category: dict[int, list[tuple[str, str]]] = {}
    for code, items in kb_grouped_raw.items():
        items.sort(key=lambda t: (t[0], t[1], t[2]), reverse=True)
        kb_by_category[code] = [(t[3], t[4]) for t in items]

    snapshot = _AnalyzerCacheSnapshot(
        loaded_at=time.monotonic(),
        exact_rules_map=exact_rules_map,
        combo_rules=combo_rules,
        kb_exact_map=kb_exact_map,
        kb_by_category=kb_by_category,
    )
    with _CACHE_LOCK:
        _CACHE_SNAPSHOT = snapshot
    return snapshot


def _match_single_term(original_text: str, normalized_text: str, term: str) -> str | None:
    cleaned = term.strip().lower()
    if not cleaned:
        return None
    if re.search(r"[a-z0-9]", cleaned):
        regex = re.compile(rf"(?<!\w){re.escape(cleaned)}(?!\w)", flags=re.IGNORECASE)
        match = regex.search(original_text)
        return match.group(0) if match else None
    if cleaned in normalized_text:
        return term.strip()
    return None


def match_phrase_combo_rule(original_text: str, pattern: str) -> list[str] | None:
    """
    Mencocokkan aturan kombinasi frasa:
      - Pisahkan klausa wajib dengan `+` (semua klausa wajib muncul).
      - Di dalam tiap klausa, alternatif dipisahkan dengan `|` (salah satu wajib muncul).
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
    exact_rules_map: dict[str, CachedRule],
    combo_rules: list[CachedRule],
) -> tuple[CachedRule, list[str]] | None:
    norm_exact = normalize_for_exact_rule(original_text)
    if not norm_exact:
        return None

    exact_hit = exact_rules_map.get(norm_exact)
    if exact_hit is not None:
        return exact_hit, [original_text]

    for rule in combo_rules:
        hits = match_phrase_combo_rule(original_text, rule.pattern)
        if hits:
            return rule, hits

    return None


def _extract_matching_kb_keywords(
    original_text: str,
    kb_by_category: dict[int, list[tuple[str, str]]],
    target_category_code: int,
    max_items: int = 4,
) -> list[str]:
    """Cari kata kunci dari KB yang muncul di teks untuk mendukung highlight UI."""
    normalized = _normalize_text(original_text)
    candidates = kb_by_category.get(target_category_code)
    if not normalized or not candidates:
        return []

    found: list[str] = []
    for norm_kw, raw_kw in candidates:
        if norm_kw in normalized and re.search(rf"(?<!\w){re.escape(norm_kw)}(?!\w)", normalized):
            if raw_kw not in found:
                found.append(raw_kw)
                if len(found) >= max_items:
                    break
    return found


class HybridPragmaLensAnalyzer:
    """
    Mesin analisis lokal ASIK! / PragmaLens (tanpa Gemini API):
      1. Cek aturan Auto-Label 2-Lapis aktif (Exact -> Phrase Combo) dari cache memori (TTL 120s).
      2. Cek kecocokan persis pada Knowledge Base yang sudah diverifikasi peneliti (O(1) lookup).
      3. Jalankan model lokal (IndoBERTweet -> IndoBERT -> TF-IDF) untuk memahami konteks penuh.
      4. Perkaya hasil dengan kata kunci pendukung + analisis paralinguistik (Capslock, Emoji, Partikel).
    """

    def __init__(self, settings: Settings, db: Session) -> None:
        self._settings = settings
        self._db = db

    def analyze_texts(self, texts: list[str]) -> list[AnalysisResult]:
        snapshot = _load_cache_snapshot(self._db)
        final_results: dict[int, AnalysisResult] = {}
        pending_for_ml: list[tuple[int, str]] = []

        rule_hits: Counter[int] = Counter()
        kb_hits: Counter[int] = Counter()

        for idx, original_text in enumerate(texts):
            # 1. Cek Auto-Label Rules 2-Lapis (Exact -> Phrase Combo)
            rule_match = _match_auto_label_rule(
                original_text,
                snapshot.exact_rules_map,
                snapshot.combo_rules,
            )
            if rule_match is not None:
                matched_rule, matched_phrases = rule_match
                rule_hits[matched_rule.id] += 1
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
                    paralinguistic_signals=para.signals,
                )
                continue

            # 2. Cek kecocokan persis (exact match) di Knowledge Base terverifikasi (O(1))
            norm_text = _normalize_text(original_text)
            exact_entry = snapshot.kb_exact_map.get(norm_text) if norm_text else None
            if exact_entry is not None:
                kb_hits[exact_entry.id] += 1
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
                    paralinguistic_signals=para.signals,
                )
            else:
                pending_for_ml.append((idx, original_text))

        # Batch update hit_count / frequency hanya jika ada aturan atau KB yang terpakai
        if rule_hits or kb_hits:
            for rule_id, count in rule_hits.items():
                self._db.query(AutoLabelRule).filter(AutoLabelRule.id == rule_id).update(
                    {AutoLabelRule.hit_count: AutoLabelRule.hit_count + count}
                )
            for kb_id, count in kb_hits.items():
                self._db.query(KnowledgeBase).filter(KnowledgeBase.id == kb_id).update(
                    {KnowledgeBase.frequency: KnowledgeBase.frequency + count}
                )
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
                kb_keywords = _extract_matching_kb_keywords(
                    original_text, snapshot.kb_by_category, cat.code
                )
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

                top_preds = [
                    TopPredictionItem(
                        category_code=code,
                        category_name=get_category_by_code(code).category_name,
                        main_category=get_category_by_code(code).main_category,
                        probability=round(float(pct), 1),
                    )
                    for idx_p, (code, _name, pct) in enumerate(pred.top3)
                    if idx_p == 0 or pct >= 1.0
                ]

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
                    top_predictions=top_preds,
                    paralinguistic_signals=para.signals,
                )

        return [final_results[idx] for idx in range(len(texts))]
