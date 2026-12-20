# ASIK! — Arena Simulasi Interaksi & Komunikasi

Aplikasi web analisis kesantunan (*politeness*), deteksi tanda paralinguistik, dan arena simulasi komunikasi lintas budaya Bahasa Indonesia berbasis riset **Ilmu Komunikasi — Telkom University** (*Ruang Santun*).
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

Model klasifikasi berjalan **100% lokal (tanpa ketergantungan Gemini API)** menggunakan **IndoBERTweet** yang telah di-*fine-tune* pada korpus riset kuantitatif (**24.175 teks unik**, **11 kategori taksonomi resmi**, akurasi biner **84,72%**).

---

## Peta Dokumentasi (Baca Ini Dulu untuk Dev Baru)

| Dokumen | Isi & Tujuan |
| :--- | :--- |
| **[README.md](README.md)** | Panduan onboarding, instalasi lokal, environment variable, akun/RBAC, & troubleshooting. |
| **[ARSITEKTUR.md](ARSITEKTUR.md)** | Diagram arsitektur, daftar lengkap 25 endpoint API, skema database, struktur folder FE/BE, & alur inferensi ML. |
| **[DESIGN.md](DESIGN.md)** | Sistem desain Light-First Bauhaus, palet warna, tipografi self-hosted `Allo`, 11 maskot Geo-Squad, & guardrail anti-blur Firefox. |
| **[backend/ml/README.md](backend/ml/README.md)** | Pipeline ML (`01`–`08`), metrik evaluasi pada 4.835 data uji, bobot Hugging Face Hub, & ekspor ONNX. |
| **[AGENTS.md](AGENTS.md)** | Daftar periksa wajib sebelum commit (sinkronisasi `.md`, dependensi, keamanan, & integritas data riset). |

---

## Fitur Utama

1. **Halaman Utama (`/`) — Live Demo & Eksplorasi 11 Taksonomi:**
   - Hero interaktif dengan 11 maskot **Geo-Squad** melayang, Top Pill Badge 3 mini-avatar dinamis tersinkron, dan *Multi-Color Geo-Squad Spectrum Mesh*.
   - **Live Demo Publik** (`/api/demo/analyze`) untuk menguji kalimat secara instan lengkap dengan *highlighted phrases*, sinyal paralinguistik (Capslock, Emoji, Partikel, Mitigasi), dan probabilitas Top-3.
   - **Taxonomy Explorer** & **Bento Showcase** untuk mempelajari 11 kategori kesantunan/ketidaksopanan resmi.

2. **Arena Simulasi Quest (`/quest`) — 4 Tahap Interaktif & Gamifikasi Geo-Squad Shop:**
   - **STEP 01 (Koleksi 11 Maskot, Geo-Squad Shop & Sesi):** Koleksi 11 maskot **Geo-Squad** (*lock/unlock* + `popOut`), **Sistem Koin ASIK!**, dan **Geo-Squad Shop Studio** ala Wayground dengan karakter **Hybrid Full-Body Geo-Squad** (kepala asli Geo-Squad + badan 2.5D berwarna sesuai maskot + 6 kategori kosmetik penuh: *Aura, Baju & Jas, Celana & Rok, Kepala, Kacamata, Sepatu*, unduh PNG & *Random Dice*), pengaturan Mode Riset (`Batch / Room Code`) vs Mode Bebas, dan profil responden anonim.
   - **STEP 02 (5 Ronde):** Simulasi skenario komunikasi lintas budaya dengan pengukuran waktu respons, ganti pilihan, *streak*, serta umpan balik pragmatik berbasis IndoBERTweet.
   - **STEP 03 (Collectible Wrapped Card):** Kartu persona komunikasi asimetris dengan *vertical silver metallic spine*, animasi hover ekspresi maskot, *Celebratory Silky Waves & Glass Bubbles Backdrop*, dan tombol **`Simpan Kartu (PNG)`** (`html-to-image`).
   - **STEP 04 (Usulkan Soal):** Kontribusi skenario baru dari peserta untuk dimoderasi peneliti/admin.

3. **Dashboard Peneliti & Admin (`/dashboard`, `/login`):**
   - Analisis tunggal (1–100 kalimat) dan **Batch CSV/Excel** lengkap dengan edit label, kurasi *Knowledge Base* terverifikasi, dan ekspor hasil CSV/Excel siap **SPSS**.
   - Statistik **Chi-Square Goodness-of-Fit** (SciPy), visualisasi grafik (**Recharts**), rekap telemetri Quest, audit log, dan moderasi usulan soal (RBAC: `admin`, `researcher`, `guest`).

---

## Tech Stack

- **Frontend (`frontend/`):** React 19, Vite 6, React Router v7, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, `html-to-image`, Three.js / React Three Fiber, self-hosted variable font **Allo**.
- **Backend (`backend/`):** Python, FastAPI, Uvicorn, Pydantic, SQLAlchemy (**SQLite** `pragmalens.db`), JWT HttpOnly Cookie (`python-jose`), `passlib[bcrypt]`, `slowapi` rate limiter, Pandas, OpenPyXL, SciPy.
- **Machine Learning (`backend/ml/`):** PyTorch, Hugging Face Transformers (**IndoBERTweet** `satriaasli/pragmalens-indobertweet`), Safetensors, Scikit-learn, ONNX / ONNX Runtime (untuk demo browser Static Space).

---

## Prasyarat (*Prerequisites*)

- **Python** `3.10+` (disarankan `3.11+`) + `venv`
- **Node.js** `18+` (disarankan `20 LTS`) + `npm`
- **Git**
- Koneksi internet pada *first run* untuk mengunduh bobot IndoBERTweet (`~440 MB`) dari Hugging Face Hub *(opsional jika memakai file bobot offline)*.

---

## Quick Start (Menjalankan di Lokal)

### 1. Jalankan Backend (FastAPI — Port `8000`)

**Linux / macOS:**
```bash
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
cp .env.example .env
# Pastikan COOKIE_SECURE=false di backend/.env untuk HTTP lokal
uvicorn app.main:app --reload --port 8000
```

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Pastikan COOKIE_SECURE=false di backend/.env untuk HTTP lokal
python -m uvicorn app.main:app --reload --port 8000
```

*(Opsional — jika database baru masih kosong, isi data awal dari dalam folder `backend/`:)*
```bash
python seed_dataset.py   # Seed kamus awal Knowledge Base
python seed_quest.py     # Seed 20 soal awal Paralinguistic Quest (10 Emoji + 10 Capslock)
```

### 2. Jalankan Frontend (Vite — Port `5173`)

Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```

### 3. Verifikasi Aplikasi Berjalan

- **Aplikasi Web (Frontend):** `http://127.0.0.1:5173/`
- **Health Check Backend:** `http://127.0.0.1:8000/health` *(pastikan `status: "healthy"` dan cek `ml_engine`)*
- **Swagger UI (API Docs):** `http://127.0.0.1:8000/docs`

> **Catatan Vite Proxy:** `frontend/vite.config.js` sudah mengonfigurasi proxy otomatis untuk `/api`, `/health`, `/docs`, `/redoc`, dan `/openapi.json` ke `http://127.0.0.1:8000`. Selalu akses web lewat `http://127.0.0.1:5173` (atau `http://localhost:5173`) agar cookie autentikasi `HttpOnly` berjalan dalam satu origin tanpa masalah CORS.

---

## Environment Variables (`backend/.env` & `frontend/`)

Salin `backend/.env.example` menjadi `backend/.env` (**JANGAN pernah commit `.env`**):

| Variable | Default / Contoh | Keterangan |
| :--- | :--- | :--- |
| `JWT_SECRET_KEY` | String acak min. 32 karakter | Kunci signing JWT (`openssl rand -hex 32`) |
| `JWT_EXPIRE_MINUTES` | `480` | Durasi sesi login (menit) |
| `COOKIE_SECURE` | `false` (lokal) / `true` (HTTPS) | **Wajib `false`** saat dev HTTP lokal agar cookie login tersimpan |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Daftar origin CORS dipisahkan koma (tanpa `*`) |
| `DATABASE_URL` | `sqlite:///.../pragmalens.db` *(opsional)* | Path DB SQLite kustom jika diperlukan |
| `PRAGMALENS_HF_MODEL_ID` | `satriaasli/pragmalens-indobertweet` *(opsional)* | Repo Hugging Face Hub untuk auto-download IndoBERTweet |
| `VITE_API_URL` *(frontend, opsional)* | `""` (kosong / relative path) | Biarkan kosong saat dev lokal agar memakai Vite proxy |

---

## Role Pengguna (RBAC) & Akun Dev

Saat backend pertama kali dijalankan (`lifespan` di `backend/app/main.py`), sistem otomatis membuat tabel database dan memanggil `ensure_default_users()` (`backend/app/security.py`).
- **Admin (`admin`):** Akses penuh Dashboard, kurasi Knowledge Base, ekspor SPSS, moderasi usulan soal Quest, dan melihat Audit Log.
- **Researcher (`researcher`):** Akses Dashboard analisis tunggal/batch, Chi-Square, edit label, dan ekspor data.
- **Guest (`guest`):** Bisa masuk langsung dari halaman `/login` lewat tombol mode tamu tanpa password untuk eksplorasi terbatas.

*(Lihat `DEFAULT_USERS` di `backend/app/security.py` untuk kredensial dev lokal; ubah password sebelum deployment produksi.)*

---

## Alur Kerja & Standar Kontribusi Tim

1. **Verifikasi Build Frontend:** Sebelum commit perubahan UI, wajib jalankan `cd frontend && npm run build` dan pastikan bebas error.
2. **Guardrail Anti-Blur Firefox & Aksesibilitas:**
   - **DILARANG** memakai CSS 3D transform (`perspective`, `rotateX`, `rotateY`) pada kartu, Hero mesh, maupun gelombang SVG.
   - Semua animasi wajib mematuhi `prefers-reduced-motion`.
3. **Sinkronisasi Dokumentasi & Dependensi:** Setiap menambah fitur, endpoint, library, atau skrip ML, perbarui `ARSITEKTUR.md`, `DESIGN.md`, `backend/requirements.txt`, atau `frontend/package.json` sesuai [AGENTS.md](AGENTS.md).
4. **Kebersihan Git:** File biner model (`*.safetensors`, `*.zip`, `*.joblib`, folder `indobertweet_pragmalens/`), file `.env`, dan database lokal (`*.db`) **tidak boleh di-commit**.

---

## Troubleshooting Umum

- **Login berhasil tapi langsung ter-logout di lokal:** Pastikan `COOKIE_SECURE=false` di `backend/.env` (default di `config.py` adalah `True` jika `.env` belum dibuat) dan akses frontend lewat `http://127.0.0.1:5173`.
- **Startup pertama terasa lambat:** Backend sedang mengunduh bobot IndoBERTweet (`~440 MB`) dari Hugging Face Hub ke cache lokal. Setelah selesai, startup berikutnya jauh lebih cepat.
- **Model ML fallback ke TF-IDF (`ml_engine` bukan IndoBERTweet):** Pastikan koneksi internet aktif saat *first run* atau letakkan folder bobot offline di `backend/ml/artifacts/indobertweet_pragmalens/`.
- **Database soal Quest atau Knowledge Base kosong:** Jalankan `python seed_dataset.py` dan `python seed_quest.py` di dalam folder `backend/`.
- **Port `5173` atau `8000` bentrok:** Pastikan tidak ada instance Vite/Uvicorn lain yang masih berjalan di background.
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
