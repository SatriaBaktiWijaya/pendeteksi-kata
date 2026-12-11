r"""
Seeder script untuk mengekstrak & menormalisasi kamus kata/pola dari
backend/data/Data Kuanti Utama.xlsx (atau Data Kuanti Utama(1).xlsx)
ke tabel SQLite `knowledge_base`.

Cara pakai:
    python seed_dataset.py
    python seed_dataset.py --file "data/Data Kuanti Utama.xlsx"
    python seed_dataset.py --seed-baseline   # (opsional jika file Excel belum tersedia)
"""

from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from pathlib import Path
import re
import sys

import pandas as pd

from app.database import SessionLocal, init_db
from app.models import KnowledgeBase
from app.taxonomy import get_category_by_code, normalize_main_category, resolve_category

DATA_DIR = Path(__file__).resolve().parent / "data"
CANDIDATE_EXCEL_PATHS = [
    DATA_DIR / "Data Kuanti Utama.xlsx",
    DATA_DIR / "Data Kuanti Utama(1).xlsx",
]

SKIP_SHEETS = {"akumulasi", "jan total"}
IGNORED_KEYWORDS = {"", "—", "–", "-", "nan", "none", "null", "n/a", "0"}

KEYWORD_COL_HINTS = (
    "keyword",
    "kata",
    "pola",
    "pattern",
    "frasa",
    "phrase",
    "komentar",
    "teks",
    "text",
)
CODE_COL_HINTS = ("number", "category_code", "kode", "code", "angka", "nomor kategori")
MAIN_CAT_COL_HINTS = ("main_category", "kategori utama", "kategori", "jenis", "kesantunan")
SUB_CAT_COL_HINTS = ("category_name", "subkategori", "sub kategori", "label", "klasifikasi")

BASELINE_PATTERNS: list[tuple[str, int]] = [
    ("terima kasih banyak", 1),
    ("keren banget", 1),
    ("semangat terus", 1),
    ("mohon maaf sebelumnya", 2),
    ("izin menyampaikan", 2),
    ("alangkah baiknya", 2),
    ("wah pintar sekali ya", 3),
    ("hebat banget telat", 3),
    ("bodoh banget", 4),
    ("gak punya otak", 4),
    ("katanya profesional tapi", 5),
    ("lucu ya janjinya", 5),
    ("diam kamu", 6),
    ("bikin emosi aja", 6),
    ("tolong jaga sikap", 7),
    ("jangan asal bicara", 7),
    ("sama sekali tidak berguna", 8),
    ("gagal total semua", 8),
    ("ayo lawan saja", 9),
    ("boikot sekarang", 9),
    ("capek banget nunggu", 10),
    ("kecewa berat", 10),
    ("woy woy woy", 11),
    ("parah parah parah", 11),
]


def resolve_default_excel_path() -> Path:
    for candidate in CANDIDATE_EXCEL_PATHS:
        if candidate.exists():
            return candidate
    xlsx_files = sorted(DATA_DIR.glob("*.xlsx"))
    if xlsx_files:
        return xlsx_files[0]
    return CANDIDATE_EXCEL_PATHS[0]


def normalize_keyword(raw: str) -> str:
    cleaned = str(raw).strip().lower()
    cleaned = re.sub(r"\s+", " ", cleaned)
    cleaned = cleaned.strip("\"'`.,;:!?()[]{}")
    return cleaned


def find_column(columns: list[str], hints: tuple[str, ...], exclude: set[str] | None = None) -> str | None:
    exclude = exclude or set()
    lowered = [(col, re.sub(r"\s+", " ", str(col).strip().lower())) for col in columns]

    for hint in hints:
        for orig, low in lowered:
            if orig in exclude:
                continue
            if low == hint:
                return orig

    for hint in hints:
        for orig, low in lowered:
            if orig in exclude:
                continue
            if hint in low:
                return orig

    return None


def split_keywords(raw_value: str) -> list[str]:
    text = str(raw_value).strip()
    if text.lower() in IGNORED_KEYWORDS:
        return []

    if len(text) <= 180 and any(sep in text for sep in (";", "|", "\n")):
        parts = re.split(r"[;|\n]+", text)
    elif len(text) <= 120 and "," in text and text.count(" ") <= text.count(",") * 3 + 2:
        parts = text.split(",")
    else:
        parts = [text]

    results: list[str] = []
    for part in parts:
        kw = normalize_keyword(part)
        if len(kw) >= 2 and kw not in IGNORED_KEYWORDS:
            results.append(kw[:255])
    return results


def extract_from_excel(excel_path: Path) -> list[tuple[str, int, str, str, int]]:
    if not excel_path.exists():
        raise FileNotFoundError(
            f"File dataset tidak ditemukan di: {excel_path}\n"
            "Letakkan file 'Data Kuanti Utama.xlsx' ke folder backend/data/ "
            "atau jalankan dengan --file <path> / --seed-baseline."
        )

    sheets = pd.read_excel(excel_path, sheet_name=None, engine="openpyxl")
    # keyword -> Counter[category_code]
    keyword_code_votes: dict[str, Counter[int]] = defaultdict(Counter)

    for sheet_name, df in sheets.items():
        if df is None or df.empty:
            continue
        if sheet_name.strip().lower() in SKIP_SHEETS:
            print(f"[SKIP] Sheet ringkasan '{sheet_name}' dilewati agar tidak duplikasi.")
            continue

        df = df.dropna(how="all")
        columns = [str(col) for col in df.columns]

        keyword_col = find_column(columns, KEYWORD_COL_HINTS)
        code_col = find_column(columns, CODE_COL_HINTS, exclude={keyword_col} if keyword_col else set())
        sub_cat_col = find_column(
            columns,
            SUB_CAT_COL_HINTS,
            exclude={c for c in (keyword_col, code_col) if c},
        )
        main_cat_col = find_column(
            columns,
            MAIN_CAT_COL_HINTS,
            exclude={c for c in (keyword_col, code_col, sub_cat_col) if c},
        )

        if not keyword_col or (not code_col and not sub_cat_col):
            print(f"[SKIP] Sheet '{sheet_name}': kolom keyword/kode tidak dikenali.")
            continue

        print(
            f"[READ] Sheet '{sheet_name}' (rows={len(df)}) -> "
            f"keyword='{keyword_col}', code='{code_col}', main_cat='{main_cat_col}'"
        )

        needed_cols = [c for c in (keyword_col, code_col, sub_cat_col, main_cat_col) if c]
        for row_vals in df[needed_cols].itertuples(index=False, name=None):
            row_map = dict(zip(needed_cols, row_vals))
            raw_keyword = row_map.get(keyword_col)
            if pd.isna(raw_keyword):
                continue

            raw_code = row_map.get(code_col) if code_col else None
            raw_sub = row_map.get(sub_cat_col) if sub_cat_col else None
            raw_main = row_map.get(main_cat_col) if main_cat_col else None

            if raw_code is not None and pd.isna(raw_code):
                raw_code = None
            if raw_sub is not None and pd.isna(raw_sub):
                raw_sub = None
            if raw_main is not None and pd.isna(raw_main):
                raw_main = None

            # Bersihkan typo seperti "Ketidaksopanasan" -> "Ketidaksopanan"
            _ = normalize_main_category(str(raw_main) if raw_main is not None else None)

            category = resolve_category(
                code=int(raw_code) if isinstance(raw_code, (int, float)) else raw_code,
                name=str(raw_sub) if raw_sub is not None else None,
            )
            if category is None:
                continue

            for kw in split_keywords(str(raw_keyword)):
                keyword_code_votes[kw][category.code] += 1

    aggregated: list[tuple[str, int, str, str, int]] = []
    for kw, code_counter in keyword_code_votes.items():
        dominant_code, _ = code_counter.most_common(1)[0]
        total_freq = sum(code_counter.values())
        cat = get_category_by_code(dominant_code)
        aggregated.append((kw, cat.code, cat.category_name, cat.main_category, total_freq))

    return aggregated


def upsert_entries(
    entries: list[tuple[str, int, str, str, int]],
    source: str = "dataset",
) -> tuple[int, int]:
    init_db()
    inserted = 0
    updated = 0

    with SessionLocal() as db:
        existing_map = {
            row.keyword_or_pattern: row
            for row in db.query(KnowledgeBase).all()
        }

        for keyword, code, cat_name, main_cat, freq in entries:
            existing = existing_map.get(keyword)
            if existing:
                existing.main_category = main_cat
                existing.category_code = code
                existing.category_name = cat_name
                existing.source = source
                existing.is_verified = True
                existing.frequency = max(existing.frequency, freq)
                updated += 1
            else:
                new_row = KnowledgeBase(
                    keyword_or_pattern=keyword,
                    main_category=main_cat,
                    category_code=code,
                    category_name=cat_name,
                    source=source,
                    is_verified=True,
                    frequency=freq,
                )
                db.add(new_row)
                existing_map[keyword] = new_row
                inserted += 1

        db.commit()

    return inserted, updated


def main() -> int:
    parser = argparse.ArgumentParser(description="Seed PragmaLens knowledge_base from Excel dataset.")
    parser.add_argument(
        "--file",
        type=Path,
        default=resolve_default_excel_path(),
        help="Path ke file Excel dataset (otomatis mendeteksi Data Kuanti Utama.xlsx).",
    )
    parser.add_argument(
        "--seed-baseline",
        action="store_true",
        help="Isi kamus awal (baseline 11 kategori) jika file Excel belum tersedia.",
    )
    args = parser.parse_args()

    if args.seed_baseline:
        baseline_entries: list[tuple[str, int, str, str, int]] = []
        for kw, code in BASELINE_PATTERNS:
            cat = get_category_by_code(code)
            baseline_entries.append((normalize_keyword(kw), cat.code, cat.category_name, cat.main_category, 1))
        inserted, updated = upsert_entries(baseline_entries, source="dataset")
        print(f"[OK] Baseline seeded -> inserted={inserted}, updated={updated}")
        return 0

    try:
        entries = extract_from_excel(args.file)
    except FileNotFoundError as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

    if not entries:
        print("[WARN] Tidak ada entri valid yang berhasil diekstrak dari file Excel.")
        return 1

    inserted, updated = upsert_entries(entries, source="dataset")
    print(f"[OK] Dataset seeded dari '{args.file.name}' -> inserted={inserted}, updated={updated}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
