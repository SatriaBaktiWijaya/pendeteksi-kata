"""
TAHAP 1: Eksplorasi & Pembersihan Data (EDA & Data Cleaning)
============================================================
Script ini membaca seluruh sheet bulanan dari `backend/data/Data Kuanti Utama.xlsx`,
menganalisis kualitas & distribusi labelnya (kode 1-11), lalu menyimpan dataset bersih
yang siap dipakai untuk melatih model Machine Learning di `backend/ml/data/dataset_clean.csv`.

Cara menjalankan:
    cd backend
    python ml/01_explore_and_clean.py
"""

from __future__ import annotations

from collections import Counter
import json
from pathlib import Path
import re
import sys

import pandas as pd

# Pastikan folder backend masuk ke Python path agar bisa import app.taxonomy
BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.taxonomy import TAXONOMY_BY_CODE

EXCEL_PATH = BACKEND_DIR / "data" / "Data Kuanti Utama.xlsx"
OUTPUT_DIR = Path(__file__).resolve().parent / "data"
CLEAN_CSV_PATH = OUTPUT_DIR / "dataset_clean.csv"
REPORT_JSON_PATH = OUTPUT_DIR / "eda_report.json"

SKIP_SHEETS = {"akumulasi", "jan total"}
LOW_PRIORITY_SHEETS = {"mar"}  # Sheet Mar berisi duplikat Apl-Des dengan label lebih noisy
EMPTY_MARKERS = {"", "—", "–", "-", "nan", "none", "null", "n/a"}


def find_col(columns: list[str], target_names: tuple[str, ...]) -> str | None:
    """Cari kolom berdasarkan daftar nama kandidat (case-insensitive)."""
    normalized = {str(col).strip().lower(): col for col in columns}
    for name in target_names:
        if name in normalized:
            return normalized[name]
    return None


def parse_category_code(value: object) -> int | None:
    """Ubah nilai kolom Number menjadi integer 1..11 jika valid."""
    if pd.isna(value):
        return None
    text = str(value).strip()
    match = re.search(r"\b(1[01]|[1-9])\b", text)
    if not match:
        return None
    code = int(match.group(1))
    return code if code in TAXONOMY_BY_CODE else None


def clean_text_for_storage(raw: object) -> str:
    """Rapikan whitespace ekstrem tanpa membuang huruf kapital, tanda baca, atau emoji."""
    if pd.isna(raw):
        return ""
    text = str(raw).replace("\r\n", "\n").replace("\r", "\n").strip()
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text


def normalize_for_dedup(text: str) -> str:
    """Normalisasi khusus untuk mendeteksi teks duplikat persis."""
    return re.sub(r"\s+", " ", text.strip().lower())


def main() -> None:
    if not EXCEL_PATH.exists():
        raise FileNotFoundError(f"File Excel tidak ditemukan: {EXCEL_PATH}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Membaca file Excel: {EXCEL_PATH.name} ...")
    sheets = pd.read_excel(EXCEL_PATH, sheet_name=None, engine="openpyxl")

    raw_rows: list[dict[str, object]] = []
    sheet_stats: list[dict[str, object]] = []

    for sheet_name, df in sheets.items():
        if sheet_name.strip().lower() in SKIP_SHEETS:
            print(f"  [SKIP] Sheet ringkasan: {sheet_name}")
            continue

        df = df.dropna(how="all")
        cols = [str(c) for c in df.columns]
        text_col = find_col(cols, ("text", "teks", "komentar"))
        code_col = find_col(cols, ("number", "kode", "code", "category_code"))
        keyword_col = find_col(cols, ("keyword", "kata"))

        if not text_col or not code_col:
            print(f"  [WARN] Sheet '{sheet_name}' tidak punya kolom text/Number -> dilewati. Kolom: {cols}")
            continue

        total_rows = len(df)
        valid_in_sheet = 0
        invalid_text = 0
        invalid_code = 0

        for _, row in df.iterrows():
            text = clean_text_for_storage(row.get(text_col))
            if not text or text.lower() in EMPTY_MARKERS:
                invalid_text += 1
                continue

            code = parse_category_code(row.get(code_col))
            if code is None:
                invalid_code += 1
                continue

            keyword = ""
            if keyword_col:
                kw_raw = clean_text_for_storage(row.get(keyword_col))
                if kw_raw.lower() not in EMPTY_MARKERS:
                    keyword = kw_raw

            cat = TAXONOMY_BY_CODE[code]
            raw_rows.append(
                {
                    "sheet": sheet_name,
                    "text": text,
                    "text_dedup_key": normalize_for_dedup(text),
                    "keyword": keyword,
                    "category_code": code,
                    "main_category": cat.main_category,
                    "category_name": cat.category_name,
                }
            )
            valid_in_sheet += 1

        sheet_stats.append(
            {
                "sheet": sheet_name,
                "total_rows": total_rows,
                "valid_rows": valid_in_sheet,
                "dropped_empty_text": invalid_text,
                "dropped_invalid_code": invalid_code,
            }
        )
        print(
            f"  [OK] {sheet_name:<6} | total={total_rows:>6} | valid={valid_in_sheet:>6} "
            f"| kosong={invalid_text:>4} | kode_invalid={invalid_code:>4}"
        )

    raw_df = pd.DataFrame(raw_rows)
    total_valid_before_dedup = len(raw_df)

    # Deteksi duplikat & konflik label (teks sama persis tapi diberi kode kategori berbeda)
    grouped_codes = raw_df.groupby("text_dedup_key")["category_code"].agg(list)
    duplicate_groups = int((grouped_codes.map(len) > 1).sum())
    conflicting_groups = int((grouped_codes.map(lambda codes: len(set(codes))) > 1).sum())

    # Resolusi duplikat:
    # Prioritaskan label dari sheet bulanan (Jan 1, Jan 2, Feb, Apl-Des) di atas sheet Mar.
    # Sheet Mar hanya dipakai jika teks tersebut memang hanya muncul di Mar.
    clean_records: list[dict[str, object]] = []
    resolved_by_monthly_priority = 0

    for _, group in raw_df.groupby("text_dedup_key", sort=False):
        monthly_group = group[~group["sheet"].str.strip().str.lower().isin(LOW_PRIORITY_SHEETS)]
        if not monthly_group.empty:
            source_group = monthly_group
            if len(monthly_group) < len(group) and len(set(group["category_code"])) > 1:
                resolved_by_monthly_priority += 1
        else:
            source_group = group

        code_votes = Counter(source_group["category_code"].tolist())
        winning_code, _ = code_votes.most_common(1)[0]
        cat = TAXONOMY_BY_CODE[winning_code]

        first_row = source_group.iloc[0]
        keywords = [k for k in dict.fromkeys(group["keyword"].tolist()) if k]
        clean_records.append(
            {
                "text": first_row["text"],
                "keyword": "; ".join(keywords[:5]),
                "category_code": winning_code,
                "main_category": cat.main_category,
                "category_name": cat.category_name,
                "sheet_first_seen": first_row["sheet"],
                "occurrences": len(group),
                "had_label_conflict": len(set(group["category_code"])) > 1,
                "had_monthly_conflict": len(set(source_group["category_code"])) > 1,
            }
        )

    clean_df = pd.DataFrame(clean_records)
    clean_df["word_count"] = clean_df["text"].str.split().str.len()
    clean_df["char_count"] = clean_df["text"].str.len()

    # Simpan dataset bersih
    clean_df.to_csv(CLEAN_CSV_PATH, index=False, encoding="utf-8-sig")

    # Hitung distribusi label
    dist_rows = []
    for code, cat in sorted(TAXONOMY_BY_CODE.items()):
        count = int((clean_df["category_code"] == code).sum())
        pct = round((count / len(clean_df)) * 100, 2) if len(clean_df) else 0.0
        dist_rows.append(
            {
                "code": code,
                "main_category": cat.main_category,
                "category_name": cat.category_name,
                "count": count,
                "percent": pct,
            }
        )

    main_dist = clean_df["main_category"].value_counts().to_dict()
    keyword_filled = int((clean_df["keyword"].str.len() > 0).sum())

    monthly_conflicts = int(clean_df["had_monthly_conflict"].sum())
    report = {
        "source_file": str(EXCEL_PATH.name),
        "total_valid_before_dedup": total_valid_before_dedup,
        "total_unique_clean": len(clean_df),
        "duplicate_text_groups": duplicate_groups,
        "conflicting_label_groups": conflicting_groups,
        "resolved_by_monthly_priority": resolved_by_monthly_priority,
        "remaining_monthly_label_conflicts": monthly_conflicts,
        "rows_with_keyword_filled": keyword_filled,
        "rows_without_keyword": int(len(clean_df) - keyword_filled),
        "word_count_summary": {
            "min": int(clean_df["word_count"].min()),
            "median": float(clean_df["word_count"].median()),
            "mean": round(float(clean_df["word_count"].mean()), 1),
            "p95": float(clean_df["word_count"].quantile(0.95)),
            "max": int(clean_df["word_count"].max()),
        },
        "main_category_distribution": main_dist,
        "category_distribution": dist_rows,
        "sheets": sheet_stats,
    }

    REPORT_JSON_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")

    # Cetak ringkasan yang mudah dibaca
    print("\n" + "=" * 72)
    print("RINGKASAN HASIL EKSPLORASI & PEMBERSIHAN DATA")
    print("=" * 72)
    print(f"Total baris valid (sebelum deduplikasi) : {total_valid_before_dedup:,}")
    print(f"Total teks unik bersih (siap dilatih)   : {len(clean_df):,}")
    print(f"Grup teks duplikat                      : {duplicate_groups:,}")
    print(f"Grup teks dengan konflik label (total)  : {conflicting_groups:,}")
    print(f"  -> Diselesaikan prioritas bulanan     : {resolved_by_monthly_priority:,}")
    print(f"  -> Konflik antar sheet bulanan saja   : {monthly_conflicts:,}")
    print(f"Baris yang punya kolom Keyword terisi   : {keyword_filled:,} ({keyword_filled / len(clean_df) * 100:.1f}%)")
    print(
        f"Panjang teks (jumlah kata)              : min={report['word_count_summary']['min']}, "
        f"median={report['word_count_summary']['median']:.0f}, "
        f"rata-rata={report['word_count_summary']['mean']}, "
        f"max={report['word_count_summary']['max']}"
    )

    print("\nDistribusi Kategori Utama:")
    for k, v in main_dist.items():
        print(f"  - {k:<16}: {v:>6,} ({v / len(clean_df) * 100:.1f}%)")

    print("\nDistribusi 11 Kategori (Kode 1 - 11):")
    print(f"  {'Kode':<4} | {'Kategori Utama':<15} | {'Subkategori':<20} | {'Jumlah':>7} | {'Persen':>6}")
    print("  " + "-" * 64)
    for r in dist_rows:
        print(
            f"  {r['code']:<4} | {r['main_category']:<15} | {r['category_name']:<20} "
            f"| {r['count']:>7,} | {r['percent']:>5.2f}%"
        )

    print(f"\n[SAVED] Dataset bersih : {CLEAN_CSV_PATH}")
    print(f"[SAVED] Laporan EDA    : {REPORT_JSON_PATH}")


if __name__ == "__main__":
    main()
