# Arsitektur Sistem ASIK! (Telkom University)

Dokumen ini menjelaskan struktur dan alur kerja **Backend**, **ML Pipeline**, dan **Frontend** pada aplikasi **ASIK! — Arena Simulasi Interaksi & Komunikasi**.

---

## 1. Gambaran Umum Sistem

ASIK! terdiri dari **2 modul fungsional utama**:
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
│   ├── database.py             # Koneksi SQLAlchemy & inisialisasi pragmalens.db
│   ├── models.py               # Tabel DB: User, Project, AnalysisResultRecord, KnowledgeBase, QuestQuestion, QuestResponse, QuestRoom, QuestRoomParticipant, AuditLog
│   ├── database.py             # Koneksi SQLAlchemy (Supabase PostgreSQL via psycopg v3 atau fallback SQLite pragmalens.db)
│   ├── models.py               # Tabel DB: User, Project, AnalysisResultRecord, KnowledgeBase, QuestQuestion, QuestResponse, AuditLog, LabelFeedback, AutoLabelRule
│   ├── schemas.py              # Validasi Pydantic request/response
│   ├── security.py             # JWT HttpOnly Cookie, hashing password (bcrypt), RBAC (admin/researcher/guest)
│   ├── limiter.py              # Rate limiting (slowapi)
│   ├── taxonomy.py             # Definisi resmi 11 kategori kesantunan & ketidaksopanan
│   ├── routers/
│   │   ├── auth.py             # Login, logout, register, profil sesi aktif
│   │   ├── batch.py            # Preview CSV/Excel, analisis batch, edit label, export CSV/Excel
│   │   ├── quest.py            # Mulai kuis 5 ronde, submit jawaban, usul soal, Quick Count & moderasi admin
│   │   └── quest_rooms.py      # Live Classroom Quest (Guru buat ruang + PIN 6 digit, Lobby siswa, mulai bersama, live monitoring, rekap & leaderboard kondisional)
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
├── Dockerfile                  # Image Docker CPU-only Python 3.11 + pre-cache BahasaAsik (IndoBERTweet) untuk HF Spaces / VPS / Cloud Run
├── .dockerignore               # Mengabaikan .env, *.db, data mentah, & artefak ML besar saat build Docker
├── requirements-hf.txt         # Dependensi backend khusus container CPU (pin bcrypt==4.0.1 untuk kompatibilitas passlib)
├── HF_SPACE_README.md          # Card/README konfigurasi Docker Space Hugging Face (port 7860)
├── deploy_hf_space.py          # Skrip unggah otomatis bundle bersih + Space Secrets ke Hugging Face Docker Space
└── requirements.txt            # Daftar dependensi Python backend & ML
```

### Alur Inferensi Analisis (`services/analyzer.py` + `services/local_ml.py`)
1. **Auto-Label 2-Lapis Terkurasi (`auto_label_rules`):** Cek aturan aktif dari peneliti & hasil review koreksi user — prioritas (1a) kecocokan kalimat penuh ter-normalisasi (`exact`, `confidence = 98%`), lalu (1b) kombinasi frasa multi-kata/sinonim (`phrase_combo`, mis. `keren banget + baru datang|telat`, `confidence = 95%`) yang aman dari *false positive* kata tunggal.
2. **Verified Exact Match (`knowledge_base`):** Jika kalimat persis sama dengan entri `knowledge_base` yang sudah diverifikasi peneliti (`is_verified = True`), sistem memakai label terverifikasi tersebut (`confidence = 98%`).
3. **IndoBERTweet Local Inference + HF Hub Fallback:** Semua kalimat lainnya diproses oleh `LocalMLEngine` dengan urutan prioritas: folder lokal `indobertweet_pragmalens/` → auto-download Hugging Face Hub (`satriaasli/pragmalens-indobertweet`, dapat diatur lewat `PRAGMALENS_HF_MODEL_ID`) → fallback lokal `indobert_pragmalens/` → fallback `pragmalens_baseline.joblib`. Thread CPU dibatasi (`OMP_NUM_THREADS=1`, `MKL_NUM_THREADS=1`) agar hemat memori di Windows.
4. **Pengayaan Paralinguistik & Kualitatif:** `analyze_paralinguistics()` mendeteksi rasio Capslock, Emoji (positif/negatif/multitafsir), partikel percakapan (`sih`, `kok`, `doang`, `dong`, dll.), dan penanda mitigasi untuk menyusun *highlighted phrases* dan penjelasan (*reasoning*) bersama Top-3 probabilitas kategori.

### Daftar Lengkap Endpoint API

#### 1. Health, Taksonomi & Analisis Publik/Dashboard (`app/main.py`)
| Method | Endpoint | Akses / Catatan | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Publik | Info dasar API & tautan Swagger (`/docs`) |
| `GET` | `/health` | Publik | Status server, jumlah entri KB, & model ML aktif (`ml_engine`, `ml_loaded`) |
| `GET` | `/api/taxonomy` | Publik | Daftar resmi 11 kategori kesantunan & ketidaksopanan |
| `GET` | `/api/knowledge-base` | Login | Daftar entri kamus *Knowledge Base* terverifikasi |
| `POST` | `/api/demo/analyze` | Publik *(15 req/menit)* | Analisis 1 kalimat publik di Landing Page (IndoBERTweet + Paralinguistik) |
| `POST` | `/api/analyze` | Login (`admin`/`researcher`/`guest`) | Analisis 1–100 kalimat dari Dashboard |
| `POST` | `/api/stats/chi-square` | Login | Uji statistik Chi-Square Goodness-of-Fit (SciPy) |

#### 2. Autentikasi, RBAC & Audit (`app/routers/auth.py`)
| Method | Endpoint | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Publik | Login email/password → set JWT `HttpOnly` cookie (`pragmalens_access_token`) |
| `POST` | `/api/auth/guest` | Publik | Masuk cepat sebagai role `guest` tanpa password |
| `POST` | `/api/auth/logout` | Login | Hapus cookie sesi aktif |
| `GET` | `/api/auth/me` | Login | Profil & role pengguna sesi aktif |
| `GET` | `/api/admin/audit-logs` | `admin` | Riwayat log keamanan & aktivitas kurasi |

#### 3. Proyek, Batch CSV/Excel & Kurasi (`app/routers/batch.py`)
| Method | Endpoint | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/projects` | Login | Membuat proyek riset baru |
| `GET` | `/api/projects` | Login | Daftar proyek riset beserta hasil analisisnya |
| `POST` | `/api/upload/preview` | Login | Pratinjau kolom file CSV/Excel (maks. 5 MB) |
| `POST` | `/api/analyze-batch` | Login | Analisis batch CSV/Excel massal menggunakan IndoBERTweet |
| `PATCH` | `/api/results/{result_id}` | `admin`/`researcher` | Koreksi label hasil analisis & sinkronisasi ke KB |
| `PATCH` | `/api/knowledge-base/{kb_id}` | `admin`/`researcher` | Verifikasi / sunting entri *Knowledge Base* |
| `GET` | `/api/projects/{project_id}/export` | Login | Ekspor hasil analisis ke CSV/Excel siap SPSS (dengan sanitasi anti-CSV Injection) |

#### 4. Paralinguistic Quest & Moderasi (`app/routers/quest.py`)
| Method | Endpoint | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/quest/start` | Publik | Memulai sesi Quest 5 ronde (`emoji` / `capslock` / campuran) |
| `POST` | `/api/quest/submit` | Publik | Mengirim jawaban 5 ronde & telemetri, menerima ringkasan perbandingan |
| `POST` | `/api/quest/propose` | Publik | Mengusulkan skenario soal baru dari STEP 04 |
| `GET` | `/api/admin/quest/quick-count` | `admin`/`researcher` | Rekap statistik Quick Count persepsi publik |
| `GET` | `/api/admin/quest/pending` | `admin` | Daftar usulan soal menunggu moderasi |
| `PATCH` | `/api/admin/quest/{question_id}` | `admin` | Menyetujui (*approve*) atau menolak usulan soal |

#### 5. Live Classroom Quest — Mode Guru & Peserta Didik (`app/routers/quest_rooms.py`)
| Method | Endpoint | Akses | Fungsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/quest/rooms` | `admin`/`researcher` | Guru membuat ruang game baru & otomatis generate PIN 6 digit |
| `GET` | `/api/quest/rooms` | `admin`/`researcher` | Daftar riwayat ruang game kelas |
| `GET` | `/api/quest/rooms/{pin}` | Publik | Ambil status ruang game (Lobby avatar, Live Monitoring, Rekap & `show_leaderboard`) |
| `POST` | `/api/quest/rooms/{pin}/join` | Publik | Peserta didik masuk Lobby dengan PIN, Nama, Maskot & kosmetik |
| `POST` | `/api/quest/rooms/{pin}/start` | `admin`/`researcher` | Guru memulai game (memicu countdown 3-2-1 di layar seluruh siswa) |
| `POST` | `/api/quest/rooms/{pin}/answer` | Publik *(player_token)* | Siswa mengirim jawaban per soal (*self-paced*) & memperbarui skor live |
| `POST` | `/api/quest/rooms/{pin}/finish` | `admin`/`researcher` | Guru mengakhiri game & menampilkan rekap final (papan peringkat hanya jika peserta > 1) |

### Integrasi Dev Proxy & Keamanan
- **Single-Origin Proxy (`frontend/vite.config.js`):** Pada mode dev lokal, Vite mem-proxy `/api`, `/health`, `/docs`, `/redoc`, dan `/openapi.json` langsung ke `http://127.0.0.1:8000` sehingga `API_BASE_URL` cukup kosong (`""`) dan cookie `HttpOnly` bekerja mulus tanpa masalah CORS.
- **Keamanan OWASP (`app/main.py` & `app/security.py`):** JWT `HttpOnly` Cookie (`HS256`), password hashing `bcrypt`, rate limiting `slowapi`, security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`), batas upload 5 MB, anti-CSV formula injection, dan global 500 handler tanpa membocorkan stack trace.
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

Frontend dibangun dengan **React 19 + Vite 6**, **React Router v7**, **Tailwind CSS v4**, **Framer Motion**, **Lucide React**, **Recharts**, **`html-to-image`**, dan **Three.js / React Three Fiber** menggunakan sistem desain **Light-First Geometris Bauhaus** (dengan Deep Navy Dark Mode opsional) serta **100% font variabel self-hosted `Allo`** (lihat [DESIGN.md](DESIGN.md)).

### Struktur Direktori
```text
frontend/
├── public/fonts/                   # Font variabel Allo (WOFF2 + lisensi OFL)
└── src/
    ├── App.jsx                     # Routing utama (/, /login, /quest, /join, /guru/game, /dashboard)
    ├── main.jsx                    # Entrypoint React + ThemeProvider (Light default) & AuthProvider
    ├── context/
    │   ├── AuthContext.jsx         # State login/guest & pemanggilan /api/auth/me
    │   └── ThemeContext.jsx        # Toggle Light Mode (default) / Deep Navy Dark Mode
    ├── data/
    │   ├── samples.js              # Konstanta API_BASE_URL, palet warna 11 taksonomi WCAG AA, preset teks
    │   ├── avatarCosmetics.js      # Katalog 26 Set Kostum (Avengers, Infinity Saga, Doomsday 2026, Anime, Street) + 108 item di 6 kategori (termasuk 19 Aura), Koin ASIK!, & store localStorage
    │   ├── questQuestionPool.js    # Bank 33 skenario acak (11 kategori × 3 variasi) dengan konteks & paralinguistik
    │   └── questResearch.js        # Pengacakan soal prioritas lock/unlock, store telemetri, persona, & ekspor CSV SPSS
    ├── pages/
    │   ├── LandingPage.jsx         # Halaman utama: Hero Multi-Color Spectrum Mesh (U-arch), 11 maskot melayang, 3 mini-avatar pill dinamis, LiveDemoWidget, BentoShowcase, TaxonomyExplorer
    │   ├── QuestPage.jsx           # Arena Simulasi Quest 4 tahap (Lobby & koleksi 11 maskot, 5 ronde, STEP 03 Wrapped, STEP 04 Usulkan Soal, Mode Riset/Batch, telemetri)
    │   ├── TeacherGameHostPage.jsx # Mode Guru (/guru/game): buat game + generate/salin PIN 6 digit, Lobby avatar siswa, tombol Mulai Game, Live Monitoring, & Rekap
    │   ├── StudentJoinGamePage.jsx # Mode Peserta Didik (/join): input PIN, input Nama & pilih cepat Maskot, Ruang Tunggu (Lobby), Countdown 3-2-1, Kuis self-paced, & Rekap
    │   ├── LoginPage.jsx           # Halaman autentikasi (Admin / Researcher / Guest)
    │   └── DashboardPage.jsx       # Workspace peneliti: analisis live/batch, grafik Recharts, Chi-Square, kurasi KB, Rekap & Telemetri Quest
    └── components/
        ├── AppleEmoji.jsx          # Renderer emoji bergaya Apple/macOS (CDN emoji-datasource-apple + fallback otomatis) & helper teks
        ├── AsikLogo.tsx            # Logo flat-geometric ASIK! (Cobalt, Mint, Lilac Pink, Deep Navy) + public/favicon.svg
        ├── GeoSquadAvatar.jsx      # 11 maskot SVG animasi Bauhaus (portrait ikonik & GeoSquadHeadSvg) + popOutMode/popOutActive & dialog reaktif
        ├── GeoSquadFullBody.jsx    # Hybrid Full-Body Geo-Squad (kepala asli Geo-Squad + badan 2.5D berwarna sesuai maskot + baju/celana/sepatu penuh) + GeoSquadShopPreview
        ├── AvatarCosmeticLayers.jsx # Layer SVG 2D aksesoris kepala & kacamata untuk Geo-Squad
        ├── AvatarWardrobeModal.jsx # Geo-Squad Studio Shop ala Wayground (sidebar 7 tab: Set Kostum + 6 kategori, konfirmasi beli 2 langkah, panggung spotlight, download PNG & random dice)
        ├── QuestGameArena.jsx      # Layar penuh Game Arena ala Wayground untuk pengerjaan STEP 02 (HUD atas, kartu soal, tombol jawaban besar + shortcut 1/2/Enter, player dock bawah)
        ├── ClassroomLeaderboard.jsx # Podium Juara 1-3 & papan peringkat kelas (hanya tampil jika peserta > 1 orang)
        ├── QuestPersonaCard.jsx    # Collectible Wrapped Card asimetris (vertical metallic spine S-curve, interactive 2D hover/popOut, 2D foil & ekspor PNG html-to-image)
        ├── GeoSquadAvatar.jsx      # 11 maskot SVG animasi Bauhaus (Sapa, Rama, Sindi, Cemo, Roni, Bara, Tegu, Ceci, Pantik, Sambat, Gema) + dialog reaktif via Portal viewport-aware
        ├── BahasaAsikModal.jsx     # Pop-up interaktif (Portal) penjelasan asal data riset & animasi 3 tahap cara kerja model BahasaAsik + BahasaAsikTrigger global
        ├── QuestPersonaCard.jsx    # Collectible Wrapped Card asimetris (vertical metallic spine S-curve, interactive 2D foil & ekspor PNG)
        ├── WrappedStageBackdrop.jsx # Celebratory Multi-Color Silky Waves, halftone dots, glass bubbles & confetti backdrop untuk STEP 03 Quest
        ├── Navbar.jsx              # Navigasi global dengan <AsikLogo />, skip-link, tablet-safe & toggle tema
        ├── HeroGeometricScene.jsx  # Komposisi ubin segitiga Bauhaus + kartu simulasi chat interaktif
        ├── LiveDemoWidget.jsx      # 1 Input Bar publik yang langsung memanggil /api/demo/analyze (IndoBERTweet) + bar distribusi probabilitas Top-3, chip paralinguistik, & panel koreksi label
        ├── BentoShowcase.jsx       # Ringkasan kapabilitas riset, Chi-Square, Quest, dan audit keamanan
        ├── TaxonomyExplorer.jsx    # Eksplorasi interaktif 11 kategori kesantunan
        ├── motion/                 # Primitif animasi (AmbientMotion, MotionPrimitives, SaasPrimitives)
        └── dashboard/              # InputCard, ResultCard, AnalyticsSection, KpiSummaryRow, EditLabelModal, dll.
```

---

## 5. Menjalankan Proyek Secara Lokal

1. **Backend (Port 8000):**
   ```bash
   # Linux / macOS
   cd backend && source .venv/bin/activate
   uvicorn app.main:app --reload --port 8000
   ```
   ```powershell
   # Windows (PowerShell)
   cd backend
   .venv\Scripts\Activate.ps1
   python -m uvicorn app.main:app --reload --port 8000
   ```
   *(Jika folder `backend/ml/artifacts/indobertweet_pragmalens/` belum tersedia di lokal, backend otomatis mengunduh dari Hugging Face Hub `satriaasli/pragmalens-indobertweet`, atau fallback ke baseline TF-IDF saat offline.)*

2. **Frontend (Port 5173):**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
