# Arsitektur Sistem PragmaLens (Telkom University)

Dokumen ini menjelaskan struktur dan alur kerja **Backend**, **ML Pipeline**, dan **Frontend** pada aplikasi **PragmaLens — Sistem Analisis Kesantunan Bahasa & Paralinguistic Quest**.

---

## 1. Gambaran Umum Sistem

PragmaLens terdiri dari **2 modul fungsional utama**:
1. **Detektor Kesantunan Bahasa (11 Kategori Taksonomi Riset):** Menganalisis kalimat Bahasa Indonesia (tunggal maupun batch CSV/Excel) menggunakan model lokal **IndoBERTweet** + **Detektor Paralinguistik** (Capslock, Emoji, Partikel, Mitigasi) tanpa ketergantungan pada Gemini API.
2. **Paralinguistic Quest (Kuis Interaktif & Quick Count):** Media partisipatif 5 ronde (kategori *Emoji* dan *Capslock*) untuk mengumpulkan persepsi publik, lengkap dengan *Quick Count* dan moderasi usulan soal khusus Admin.

```mermaid
flowchart LR
    U["Pengguna / Peneliti (Browser)"] --> FE["Frontend React + Vite (Port 5173)"]
    FE -->|HTTP JSON + HttpOnly Cookie| API["FastAPI Backend (Port 8000)"]

    subgraph Backend ["Backend Services (backend/app/)"]
        API --> AUTH["Auth & RBAC (routers/auth.py)"]
        API --> QUEST["Paralinguistic Quest (routers/quest.py)"]
        API --> BATCH["Upload & Export Batch (routers/batch.py)"]
        API --> AN["HybridPragmaLensAnalyzer (services/analyzer.py)"]
        API --> STAT["Chi-Square Engine (services/stats.py)"]
    end

    AN --> KB[("SQLite DB: pragmalens.db")]
    AN --> ML["LocalMLEngine (services/local_ml.py)"]
    ML --> BERT["IndoBERTweet (indobertweet_pragmalens/)"]
    ML --> PARA["Detektor Paralinguistik (Capslock, Emoji, Partikel)"]
    AUTH --> KB
    QUEST --> KB
    BATCH --> KB
```

---

## 2. Arsitektur Backend (`backend/`)

Backend dibangun dengan **FastAPI**, **SQLAlchemy (SQLite)**, dan **PyTorch / Transformers** (inferensi lokal CPU).

### Struktur Direktori
```text
backend/
├── app/
│   ├── main.py                 # Entrypoint FastAPI, CORS, security headers, /health, /api/demo/analyze, /api/analyze
│   ├── config.py               # Pengaturan environment (.env)
│   ├── database.py             # Koneksi SQLAlchemy (Supabase PostgreSQL via psycopg v3 atau fallback SQLite pragmalens.db)
│   ├── models.py               # Tabel DB: User, Project, AnalysisResultRecord, KnowledgeBase, QuestQuestion, QuestResponse, AuditLog, LabelFeedback, AutoLabelRule
│   ├── schemas.py              # Validasi Pydantic request/response
│   ├── security.py             # JWT HttpOnly Cookie, hashing password (bcrypt), RBAC (admin/researcher/guest)
│   ├── limiter.py              # Rate limiting (slowapi)
│   ├── taxonomy.py             # Definisi resmi 11 kategori kesantunan & ketidaksopanan
│   ├── routers/
│   │   ├── auth.py             # Login, logout, register, profil sesi aktif
│   │   ├── batch.py            # Preview CSV/Excel, analisis batch, edit label, export CSV/Excel
│   │   ├── feedback.py         # Koreksi user, review peneliti, ekspor CSV/JSONL, & CRUD aturan auto-label
│   │   └── quest.py            # Mulai kuis 5 ronde, submit jawaban, usul soal, Quick Count & moderasi admin
│   └── services/
│       ├── local_ml.py         # Loader singleton IndoBERTweet (fallback IndoBERT -> TF-IDF) + detektor paralinguistik
│       ├── analyzer.py         # Orkestrasi analisis: Auto-Label 2-Lapis -> Verified KB Exact Match -> IndoBERTweet ML -> Highlight & Reasoning
│       ├── stats.py            # Perhitungan Chi-Square Goodness-of-Fit (SciPy)
│       └── audit.py            # Pencatatan aktivitas keamanan/kurasi
├── data/                       # Data mentah riset (Excel)
├── ml/                         # Lab eksperimen, pembersihan data, training Colab, & evaluasi model
├── seed_dataset.py             # Seeder kamus awal knowledge_base (3.441 entri)
├── seed_quest.py               # Seeder 20 soal awal Paralinguistic Quest (10 Emoji + 10 Capslock)
├── seed_autolabel_rules.py     # Seeder ~36 aturan awal Auto-Label 2-Lapis (Sarkasme, Ironi, & kategori rawan keliru)
└── requirements.txt            # Daftar dependensi Python backend & ML
```

### Alur Inferensi Analisis (`services/analyzer.py` + `services/local_ml.py`)
1. **Auto-Label 2-Lapis Terkurasi (`auto_label_rules`):** Cek aturan aktif dari peneliti & hasil review koreksi user — prioritas (1a) kecocokan kalimat penuh ter-normalisasi (`exact`, `confidence = 98%`), lalu (1b) kombinasi frasa multi-kata/sinonim (`phrase_combo`, mis. `keren banget + baru datang|telat`, `confidence = 95%`) yang aman dari *false positive* kata tunggal.
2. **Verified Exact Match (`knowledge_base`):** Jika kalimat persis sama dengan entri `knowledge_base` yang sudah diverifikasi peneliti (`is_verified = True`), sistem memakai label terverifikasi tersebut (`confidence = 98%`).
3. **IndoBERTweet Local Inference + HF Hub Fallback:** Semua kalimat lainnya diproses oleh `LocalMLEngine` dengan urutan prioritas: folder lokal `indobertweet_pragmalens/` → auto-download Hugging Face Hub (`satriaasli/pragmalens-indobertweet`, dapat diatur lewat `PRAGMALENS_HF_MODEL_ID`) → fallback lokal `indobert_pragmalens/` → fallback `pragmalens_baseline.joblib`. Thread CPU dibatasi (`OMP_NUM_THREADS=1`, `MKL_NUM_THREADS=1`) agar hemat memori di Windows.
4. **Pengayaan Paralinguistik & Kualitatif:** `analyze_paralinguistics()` mendeteksi rasio Capslock, Emoji (positif/negatif/multitafsir), partikel percakapan (`sih`, `kok`, `doang`, `dong`, dll.), dan penanda mitigasi untuk menyusun *highlighted phrases* dan penjelasan (*reasoning*) bersama Top-3 probabilitas kategori.

### Endpoint Utama
| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Cek status server, jumlah entri KB, dan model ML yang aktif |
| `GET` | `/api/taxonomy` | Daftar resmi 11 kategori kesantunan/ketidaksopanan |
| `POST` | `/api/demo/analyze` | Analisis 1 kalimat publik (tanpa login, rate-limit 15 req/menit) + `top_predictions` (Top-3 ML) & `paralinguistic_signals` |
| `POST` | `/api/analyze` | Analisis 1–100 kalimat dari Dashboard |
| `POST` | `/api/upload/preview` & `/api/analyze-batch` | Pratinjau & analisis file CSV/Excel |
| `POST` | `/api/stats/chi-square` | Uji statistik Chi-Square Goodness-of-Fit |
| `GET/POST` | `/api/quest/*` | Alur permainan 5 ronde, Quick Count, dan moderasi soal |
| `POST/GET/PATCH` | `/api/feedback`, `/api/feedback/{id}/review`, `/api/feedback/export` | Kirim koreksi user, review peneliti, & ekspor dataset CSV/JSONL |
| `GET/POST/PATCH/DELETE` | `/api/auto-label-rules` | Kelola aturan Auto-Label 2-Lapis (`exact` & `phrase_combo`) |

---

## 3. Arsitektur ML Pipeline (`backend/ml/`)

Model utama dilatih dari korpus kuantitatif **Data Kuanti Utama.xlsx** (24.175 teks unik setelah deduplikasi & resolusi konflik sheet bulanan) dengan pembagian *stratified* 80/20 (`4.835` data uji tetap).

| Model | Akurasi 2 Kelas (Sopan/Tdk) | Akurasi 11 Kelas | Weighted F1 | Macro F1 | Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| TF-IDF + Logistic Regression | 80,60% | 62,09% | 62,98% | 32,62% | Fallback lokal |
| IndoBERT (`indobert-base-p1`) | 82,67% | 64,67% | 64,92% | 33,31% | Eksperimen pembanding |
| **IndoBERTweet (`indobertweet-base-uncased`)** | **84,72%** | **67,86%** | **67,87%** | **37,90%** | **Model Aktif Utama** |

Detail lengkap skrip `01`–`08`, ekspor ONNX Int8 untuk browser, dan panduan penempatan bobot model tersedia di [backend/ml/README.md](backend/ml/README.md).

### Integrasi Hugging Face Hub & Demo Publik
- **Model Hub:** [`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet) (menyimpan bobot PyTorch `model.safetensors` untuk backend FastAPI dan `onnx/model_quantized.onnx` untuk inferensi browser).
- **Demo Publik (Static Space, Gratis):** [`https://huggingface.co/spaces/satriaasli/pragmalens-demo`](https://huggingface.co/spaces/satriaasli/pragmalens-demo) — kode sumber tersimpan di `hf_space/` (Transformers.js ONNX Int8 langsung di browser + detektor paralinguistik).

---

## 4. Arsitektur Frontend (`frontend/`)

Frontend dibangun dengan **React 19 + Vite**, **Tailwind CSS v4**, **Framer Motion**, dan **Lucide React** menggunakan sistem desain **Light-First Geometris Bauhaus** (dengan Deep Navy Dark Mode opsional) serta **100% font variabel self-hosted `Allo`** (lihat [DESIGN.md](DESIGN.md)).

### Struktur Direktori
```text
frontend/
├── public/fonts/                   # Font variabel Allo (WOFF2 + lisensi OFL)
└── src/
    ├── App.jsx                     # Routing utama (/, /login, /quest, /dashboard)
    ├── main.jsx                    # Entrypoint React + ThemeProvider (Light default) & AuthProvider
    ├── context/
    │   ├── AuthContext.jsx         # State login/guest & pemanggilan /api/auth/me
    │   └── ThemeContext.jsx        # Toggle Light Mode (default) / Deep Navy Dark Mode
    ├── data/
    │   ├── samples.js              # Konstanta API_BASE_URL, palet warna 11 taksonomi WCAG AA, preset teks
    │   ├── questQuestionPool.js    # Bank 33 skenario acak (11 kategori × 3 variasi) dengan konteks & paralinguistik
    │   └── questResearch.js        # Pengacakan soal prioritas lock/unlock, store telemetri, persona, & ekspor CSV SPSS
    ├── pages/
    │   ├── LandingPage.jsx         # Halaman utama: Hero Bauhaus, LiveDemoWidget, BentoShowcase, TaxonomyExplorer
    │   ├── QuestPage.jsx           # Arena Simulasi Quest (lock/unlock 11 maskot, streak, Mode Riset/Batch, telemetri, feedback)
    │   ├── LoginPage.jsx           # Halaman autentikasi (Admin / Researcher / Guest)
    │   └── DashboardPage.jsx       # Workspace peneliti: analisis live/batch, grafik, Chi-Square, kurasi KB, Rekap & Telemetri Quest
    └── components/
        ├── AppleEmoji.jsx          # Renderer emoji bergaya Apple/macOS (CDN emoji-datasource-apple + fallback otomatis) & helper teks
        ├── AsikLogo.tsx            # Logo flat-geometric ASIK! (Cobalt, Mint, Lilac Pink, Deep Navy) + public/favicon.svg
        ├── GeoSquadAvatar.jsx      # 11 maskot SVG animasi Bauhaus (Sapa, Rama, Sindi, Cemo, Roni, Bara, Tegu, Ceci, Pantik, Sambat, Gema) + dialog reaktif via Portal viewport-aware
        ├── BahasaAsikModal.jsx     # Pop-up interaktif (Portal) penjelasan asal data riset & animasi 3 tahap cara kerja model BahasaAsik + BahasaAsikTrigger global
        ├── QuestPersonaCard.jsx    # Collectible Wrapped Card asimetris (vertical metallic spine S-curve, interactive 2D foil & ekspor PNG)
        ├── WrappedStageBackdrop.jsx # Celebratory Multi-Color Silky Waves, halftone dots, glass bubbles & confetti backdrop untuk STEP 03 Quest
        ├── Navbar.jsx              # Navigasi global dengan <AsikLogo />, skip-link, tablet-safe & toggle tema
        ├── HeroGeometricScene.jsx  # Komposisi ubin segitiga Bauhaus + kartu simulasi chat interaktif
        ├── LiveDemoWidget.jsx      # 1 Input Bar publik yang langsung memanggil /api/demo/analyze (IndoBERTweet) + bar distribusi probabilitas Top-3, chip paralinguistik, & panel koreksi label
        ├── BentoShowcase.jsx       # Ringkasan kapabilitas riset, Chi-Square, Quest, dan audit keamanan
        ├── TaxonomyExplorer.jsx    # Eksplorasi interaktif 11 kategori kesantunan
        └── dashboard/              # InputCard, ResultCard, AnalyticsSection, KpiSummaryRow, EditLabelModal, dll.
```

---

## 5. Menjalankan Proyek Secara Lokal

1. **Backend (Port 8000):**
   ```powershell
   cd backend
   pip install -r requirements.txt
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
   *(Pastikan folder model `backend/ml/artifacts/indobertweet_pragmalens/` sudah tersedia agar backend memakai IndoBERTweet; jika tidak ada, sistem otomatis fallback ke TF-IDF.)*

2. **Frontend (Port 5173):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
