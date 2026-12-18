# ASIK! — Arena Simulasi Interaksi & Komunikasi

Platform gamifikasi dan detektor kesantunan (*politeness*) bahasa Indonesia berbasis model AI lokal **`BahasaAsik`** (IndoBERTweet *fine-tuned*) & analisis paralinguistik untuk riset **Ruang Santun — Program Studi Ilmu Komunikasi, Telkom University**.

> **Dokumentasi lengkap 5W+1H, arsitektur, dan cara pembangunan model AI tersedia di [DOKUMENTASI_PROYEK.md](DOKUMENTASI_PROYEK.md).**

---

## Fitur Utama

- **Detektor Kesantunan `BahasaAsik` (11 Kategori Resmi):** Analisis kalimat tunggal publik tanpa login (*Live Demo*) maupun batch CSV/Excel hingga ratusan baris menggunakan model lokal **IndoBERTweet** + **Detektor Paralinguistik** (Capslock, Emoji, Partikel percakapan Indonesia, Mitigasi) — **tanpa bergantung pada Gemini API**.
- **Distribusi Probabilitas Top-3 & 11 Maskot Geo-Squad:** Menampilkan 3 kandidat kategori teratas beserta reaksi 11 maskot SVG Bauhaus (*Sapa, Rama, Sindi, Cemo, Roni, Bara, Tegu, Ceci, Pantik, Sambat, Gema*) dan pop-up edukasi interaktif cara kerja `BahasaAsik`.
- **Human-in-the-Loop Active Learning & Auto-Label 2-Lapis:** Pengguna dapat mengirim koreksi label langsung dari hasil prediksi ke database **Supabase PostgreSQL**, yang dapat direview peneliti untuk dijadikan aturan *Auto-Label* (`exact` & `phrase_combo`) atau diekspor ke CSV/JSONL.
- **Arena Simulasi *Paralinguistic Quest*:** Permainan interaktif 5 ronde lintas budaya dengan sistem *lock/unlock* 11 maskot, *Collectible Wrapped Card* (ekspor PNG), *Quick Count*, dan ekspor telemetri CSV siap olah **SPSS**.
- **Dashboard Peneliti & Uji Chi-Square:** Grafik distribusi 11 kategori, pengujian statistik **Chi-Square Goodness-of-Fit** (SciPy), kurasi kamus (*Knowledge Base* 3.441+ pola), autentikasi JWT HttpOnly Cookie (RBAC: Admin / Researcher / Guest), serta proteksi OWASP.

---

## Struktur Monorepo

```text
pendeteksi-kata/
├── backend/                # API FastAPI, SQLAlchemy (Supabase PostgreSQL / SQLite), Local ML BahasaAsik & ML Lab
├── frontend/               # React 19 + Vite + Tailwind CSS v4 + Framer Motion (Bauhaus + Font Allo + Geo-Squad)
├── hf_space/               # Demo publik Static Space Hugging Face (ONNX Int8 langsung di browser)
├── DOKUMENTASI_PROYEK.md   # Penjelasan menyeluruh 5W+1H, arsitektur, pembangunan model, & alur kerja sistem
├── ARSITEKTUR.md           # Peta direktori, endpoint API, dan detail teknis backend/frontend/ML
├── DESIGN.md               # Sistem desain Bauhaus, palet warna WCAG AA, tipografi Allo, & aturan aksesibilitas
└── AGENTS.md               # Daftar periksa wajib sinkronisasi dokumen & dependensi repositori
```

---

## Menjalankan Proyek Secara Lokal

### 1. Backend FastAPI (Port `8000`)

```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env
# Opsional: isi DATABASE_URL PostgreSQL Supabase di backend/.env
# (jika dikosongkan, otomatis memakai fallback SQLite lokal pragmalens.db)

# Disarankan di Windows untuk menghemat virtual memory PyTorch:
$env:OMP_NUM_THREADS="1"; $env:MKL_NUM_THREADS="1"
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- Bobot model **`BahasaAsik`** (`indobertweet_pragmalens`) otomatis dimuat dari `backend/ml/artifacts/indobertweet_pragmalens/` atau diunduh otomatis dari Hugging Face Hub ([`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet)) saat inferensi pertama.
- Dokumentasi interaktif API (Swagger UI): `http://127.0.0.1:8000/docs`

### 2. Frontend React + Vite (Port `5173`)

```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Buka aplikasi di browser: `http://127.0.0.1:5173/`

### 3. Uji Cepat Model di Terminal

```powershell
cd backend
python ml/06_compare_models.py --model indobertweet --samples
```

---

## Dokumentasi & Tautan Terkait

- **Penjelasan Lengkap 5W+1H & Arsitektur:** [DOKUMENTASI_PROYEK.md](DOKUMENTASI_PROYEK.md)
- **Arsitektur Teknis & Endpoint:** [ARSITEKTUR.md](ARSITEKTUR.md)
- **Sistem Desain Visual:** [DESIGN.md](DESIGN.md)
- **Pipeline Pelatihan ML (`01`–`08`):** [backend/ml/README.md](backend/ml/README.md)
- **Model Hugging Face Hub:** [`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet)
- **Demo Browser (ONNX Int8):** [`satriaasli/pragmalens-demo`](https://huggingface.co/spaces/satriaasli/pragmalens-demo)

---

## Kredit

- **Mitra Riset:** Ruang Santun — Program Studi Ilmu Komunikasi, Telkom University
- **Developed by:** [`@SatriaBaktiWijaya`](https://github.com/SatriaBaktiWijaya) & [`@Ekorifki`](https://github.com/Ekorifki)
