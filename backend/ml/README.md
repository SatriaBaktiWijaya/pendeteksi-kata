# PragmaLens ML Lab (`backend/ml/`)

Folder khusus untuk belajar, mengeksplorasi data, melatih, dan mengevaluasi model Machine Learning milik sendiri agar PragmaLens tidak bergantung pada Gemini API.

## Struktur Folder

- `01_explore_and_clean.py` — **Tahap 1:** Membaca seluruh sheet bulanan dari `backend/data/Data Kuanti Utama.xlsx`, mengecek kualitas data & distribusi 11 kategori, menghapus duplikat, lalu menghasilkan dataset siap latih di `data/dataset_clean.csv`.
- `data/` — Dataset bersih hasil olahan (`dataset_clean.csv`) dan laporan eksplorasi (`eda_report.json`).
- `artifacts/` — Tempat menyimpan file model terlatih (mis. `.joblib`) dan laporan evaluasi nanti pada Tahap 2.

## Alur Belajar & Pengerjaan

1. **Tahap 1 — Kenali & Rapikan Data (`01_explore_and_clean.py`)**
2. **Tahap 2 — Latih Baseline Model (TF-IDF + Logistic Regression / LinearSVC) & Evaluasi**
3. **Tahap 3 — Error Analysis & Peningkatan Akurasi**
4. **Tahap 4 — Integrasi Model ke Backend FastAPI (`app/services/analyzer.py`)**
5. **Tahap 5 (Opsional) — Upgrade ke IndoBERT dan bandingkan hasilnya dengan baseline**
