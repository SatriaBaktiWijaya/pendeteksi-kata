# ASIK! ML Lab (`backend/ml/`)

Folder eksperimen, pembersihan dataset, pelatihan, dan evaluasi model Machine Learning lokal agar **ASIK!** dapat mengklasifikasikan 11 kategori kesantunan bahasa **tanpa bergantung pada Gemini API**.

---

## Daftar Skrip & Urutan Pipeline

| File | Tahap | Fungsi |
| :--- | :--- | :--- |
| `01_explore_and_clean.py` | Tahap 1 | Membaca `backend/data/Data Kuanti Utama.xlsx` (49.720 baris), deduplikasi & resolusi konflik antar-sheet menjadi `data/dataset_clean.csv` (24.175 teks unik) + `data/eda_report.json`. |
| `02_train_baseline.py` | Tahap 2 | Melatih & membandingkan model klasik (TF-IDF kata + karakter + fitur paralinguistik) pada split stratified 80/20 (`19.340` train / `4.835` test). Output: `artifacts/pragmalens_baseline.joblib` & `artifacts/baseline_metrics.json`. |
| `03_predict_manual.py` | Tahap 2.5 | CLI sederhana untuk menguji model TF-IDF baseline secara interaktif. |
| `04_improve_and_2stage.py` | Tahap 3 | Deteksi noise label ekstrem (5-fold OOF → `data/suspected_label_noise.csv`, 470 baris) dan eksperimen arsitektur 2-tahap (`models_arch.py`). Output: `artifacts/stage3_metrics.json`. |
| `05_train_indobert_colab.py` / `.ipynb` | Tahap 5 | Fine-tuning `indobenchmark/indobert-base-p1` di GPU T4 Google Colab pada split 80/20 yang sama. Output: `artifacts/indobert_metrics.json` & `indobert_pragmalens.zip`. |
| `06_compare_models.py` | Tahap 6 | CLI perbandingan interaktif di terminal (`--model indobertweet`, `indobert`, `tfidf`, atau `both`). |
| `07_train_indobertweet_colab.py` / `.ipynb` | Tahap 7 | Fine-tuning `indolem/indobertweet-base-uncased` di GPU T4 Google Colab (model pemenang saat ini). Output: `artifacts/indobertweet_metrics.json` & `indobertweet_pragmalens.zip`. |
| `08_export_onnx.py` | Tahap 8 | Ekspor `indobertweet_pragmalens/` menjadi `onnx/model_quantized.onnx` (Int8, ~110 MB) untuk inferensi browser (Transformers.js di Hugging Face Static Space) dan verifikasi kesamaan prediksi dengan PyTorch. |

---

## Ringkasan Performa pada 4.835 Data Uji (*Test Set*)

| Model | Acc (Sopan/Tdk) | F1 (Sopan/Tdk) | Acc (11 Kelas) | Weighted F1 | Macro F1 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Baseline TF-IDF (`LogReg Balanced`) | 80,60% | 80,17% | 62,09% | 62,98% | 32,62% |
| 2-Stage (`Cleaned + Unweighted 2B`) | 81,16% | 78,54% | 65,79% | 62,86% | 27,61% |
| IndoBERT (`indobenchmark/indobert-base-p1`) | 82,67% | 81,96% | 64,67% | 64,92% | 33,31% |
| **IndoBERTweet (`indolem/indobertweet-base-uncased`)** | **84,72%** | **84,07%** | **67,86%** | **67,87%** | **37,90%** |

---

## Menyiapkan Bobot Model Lokal & Hugging Face Hub

Bobot model (`~440 MB`) di-ignore oleh `.gitignore`, dan sudah di-host di Hugging Face Hub:
- **Repo Model:** [`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet)
- **Demo Browser (Static Space):** [`satriaasli/pragmalens-demo`](https://huggingface.co/spaces/satriaasli/pragmalens-demo)

Pada mesin baru, Anda **tidak wajib** mengekstrak zip secara manual:
1. **Otomatis lewat Hugging Face Hub (Default):** Jika folder `backend/ml/artifacts/indobertweet_pragmalens/` belum ada, backend (`app/services/local_ml.py`) otomatis mengunduh `satriaasli/pragmalens-indobertweet` saat pertama kali dipakai.
2. **Atau manual offline:** Ekstrak `indobertweet_pragmalens.zip` ke `backend/ml/artifacts/indobertweet_pragmalens/` (berisi `config.json`, `model.safetensors`, `tokenizer.json`, `tokenizer_config.json`).
3. **Atau latih ulang di Google Colab (T4 GPU):** jalankan `07_train_indobertweet_colab.ipynb` dengan mengunggah `data/dataset_clean.csv` dan `data/suspected_label_noise.csv`.

---

## Uji Cepat di Terminal

```bash
# Linux / macOS
cd backend && .venv/bin/python ml/06_compare_models.py --model indobertweet
```

```powershell
# Windows (PowerShell)
cd backend
python ml/06_compare_models.py --model indobertweet
```
Tambahkan `--samples` untuk menjalankan 6 kalimat uji bawaan, atau `--model both` untuk membandingkan TF-IDF vs IndoBERTweet berdampingan.
