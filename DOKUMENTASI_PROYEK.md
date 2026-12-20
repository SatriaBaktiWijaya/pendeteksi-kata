# Dokumentasi Master Proyek — ASIK! (PragmaLens)
**Arena Simulasi Interaksi & Komunikasi — Platform Deteksi Kesantunan Bahasa Indonesia (`BahasaAsik`) & Gamifikasi Paralinguistik**

> Dokumen ini merupakan rujukan menyeluruh (*single source of truth*) yang merangkum latar belakang **5W + 1H**, perjalanan evolusi proyek, arsitektur perangkat lunak, rancangan basis data & keamanan, metodologi pembangunan model Machine Learning **`BahasaAsik`**, hingga cara kerja sistem dari hulu ke hilir.

---

## 1. Identitas Ringkas Proyek

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Platform** | **ASIK!** (*Arena Simulasi Interaksi & Komunikasi*) — berevolusi dari purwarupa awal *PragmaLens* |
| **Nama Model AI** | **`BahasaAsik`** (berbasis *IndoBERTweet Fine-Tuned* lokal + Detektor Paralinguistik) |
| **Klien / Mitra Riset** | **Tim Riset Ruang Santun — Program Studi Ilmu Komunikasi, Telkom University** (diinisiasi bersama **Pak Abed** dan tim peneliti) |
| **Tim Pengembang** | [`@SatriaBaktiWijaya`](https://github.com/SatriaBaktiWijaya) & [`@Ekorifki`](https://github.com/Ekorifki) |
| **Repositori & Demo** | GitHub: `SatriaBaktiWijaya/pendeteksi-kata` • Model Hub: [`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet) • Demo Browser: [`satriaasli/pragmalens-demo`](https://huggingface.co/spaces/satriaasli/pragmalens-demo) |
| **Domain Produksi Target** | `ruangsantun.com` |

---

## 2. Analisis 5W + 1H (Awal Mula hingga Kondisi Terkini)

### A. WHAT — Tentang Apa Proyek Ini?
**ASIK!** adalah platform web riset dan edukasi publik untuk menganalisis **kesantunan (*politeness*) dan ketidaksopanan (*impoliteness*) bahasa Indonesia di media sosial** berdasarkan **11 kategori taksonomi resmi Telkom University**. Platform ini menyatukan **tiga pilar utama** dalam satu ekosistem:
1. **Detektor Kesantunan Bahasa (`BahasaAsik`):** Pengguna publik maupun peneliti cukup memasukkan satu kalimat (*Live Demo*) atau mengunggah ratusan baris CSV/Excel (*Dashboard Batch*) untuk langsung mengetahui kategori kesantunan, distribusi probabilitas **Top-3**, sorotan frasa pemicu, dan sinyal paralinguistik (Capslock, Emoji, Partikel percakapan).
2. **Arena Gamifikasi *Paralinguistic Quest*:** Permainan simulasi 5 ronde dengan **11 maskot interaktif Geo-Squad** yang mengajak pengguna membaca nuansa komunikasi lintas budaya (khususnya konteks emoji, capslock, dan budaya tutur Bandung–Jakarta), menghasilkan kartu persona bergaya *Wrapped* yang dapat diunduh sebagai PNG, sekaligus mengumpulkan data persepsi publik siap olah **SPSS**.
3. **Workspace Peneliti & *Active Learning*:** Dashboard autentikasi RBAC yang dilengkapi statistik **Chi-Square Goodness-of-Fit**, kurasi kamus (*Knowledge Base*), antrean review koreksi pengguna (*Human-in-the-Loop*), pengelolaan aturan **Auto-Label 2-Lapis**, serta ekspor dataset berlabel ke CSV/JSONL.

### B. WHO — Siapa Klien, Pengembang, dan Penggunanya?
- **Klien / Pemilik Riset:** **Ruang Santun — Program Studi Ilmu Komunikasi, Telkom University** (Pak Abed dan tim peneliti komunikasi). Mereka menyediakan korpus utama hasil riset kuantitatif media sosial X (`49.720` baris mentah) serta temuan riset kualitatif komunikasi lintas budaya Bandung & Jakarta.
- **Tim Pengembang:** **`@SatriaBaktiWijaya`** (pipeline ML `BahasaAsik`, integrasi backend lokal/Hugging Face, Supabase PostgreSQL, Active Learning & Auto-Label 2-Lapis, desain Bauhaus & interaksi Geo-Squad) dan **`@Ekorifki`** (fondasi awal monorepo, rebranding ASIK!, upgrade Hero editorial & Spectrum Arch, sistem Quest riset & telemetri SPSS, Apple Emoji global, serta Collectible Wrapped Card).
- **Target Pengguna (3 Peran):**
  1. **Publik / Mahasiswa (Tanpa Login):** Mencoba 1 input bar *Uji Kalimat Secara Langsung*, mengirim koreksi label bila prediksi meleset, dan bermain *Paralinguistic Quest*.
  2. **Peneliti / Dosen (`researcher`):** Analisis batch CSV/Excel, uji Chi-Square, kurasi koreksi label, mengelola aturan Auto-Label, dan mengekspor data siap publikasi.
  3. **Administrator (`admin`):** Seluruh hak peneliti ditambah moderasi usulan soal Quest publik dan audit sistem.

### C. WHY — Kenapa Proyek Ini Dibuat?
Proyek ini lahir untuk menjawab **tiga masalah nyata** di ranah komunikasi digital dan riset akademik:
1. **Salah Paham Komunikasi Digital & Lintas Budaya:** Di media sosial Indonesia (khususnya X/Twitter), makna kalimat tidak cukup dibaca dari kata literalnya. Pujian seperti *"Wah keren banget ya, baru datang pas tugasnya selesai 🙂"* secara literal terdengar positif, padahal secara pragmatik adalah **Sarkastik** karena kontras konteks dan emoji multitafsir (`🙂`). Demikian pula penggunaan CAPSLOCK dan partikel (`sih`, `kok`, `doang`) yang sering dimaknai berbeda antar-latar budaya (misalnya penutur Bandung vs Jakarta).
2. **Hambatan Riset Manual & Ketergantungan API Berbayar:** Awalnya proyek purwarupa (*PragmaLens*) menggunakan **Google Gemini API**. Namun untuk riset jangka panjang dan pemakaian publik massal, API eksternal memiliki kendala kuota harian, biaya token, latensi jaringan, dan privasi data riset. Karena itu, proyek beralih membangun **model Machine Learning lokal sendiri (`BahasaAsik`)** yang dilatih langsung dari data riset Telkom University—gratis, cepat, konsisten, dan independen.
3. **Kebutuhan Data yang Terus Bertumbuh (*Active Learning*):** Bahasa slang internet Indonesia berkembang sangat cepat (*delulu*, *brainrot*, *fomo*, dll.) dan beberapa kategori riset seperti **Ironi** (25 sampel) dan **Sarkastik** (490 sampel) tergolong minoritas di dataset awal. Dengan menyematkan tombol **Koreksi Label** langsung di hasil prediksi dan sistem **Auto-Label 2-Lapis**, pengguna ikut membantu melatih dan menyempurnakan sistem secara berkelanjutan.

### D. WHERE — Di Mana Sistem Dibangun, Disimpan, dan Dijalankan?
- **Kode Sumber (Monorepo):** GitHub (`SatriaBaktiWijaya/pendeteksi-kata`), terdiri dari `backend/`, `frontend/`, dan `hf_space/`.
- **Basis Data Cloud:** **Supabase PostgreSQL 17.12** (proyek `asik-pragmalens`, region **Singapore `ap-southeast-1`**, 9 tabel publik dengan *Row Level Security* aktif) dengan dukungan fallback lokal SQLite (`pragmalens.db`) untuk pengembangan offline.
- **Pelatihan Model ML:** **Google Colab GPU Tesla T4** (untuk fine-tuning *IndoBERT* & *IndoBERTweet*).
- **Distribusi Model & Demo Browser:** **Hugging Face Hub** ([`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet)) untuk auto-download bobot PyTorch + **Hugging Face Static Space** ([`satriaasli/pragmalens-demo`](https://huggingface.co/spaces/satriaasli/pragmalens-demo)) yang menjalankan model ONNX Int8 langsung di browser pengguna.
- **Target Deployment Produksi:** Domain **`ruangsantun.com`** pada VPS Linux (spesifikasi rekomendasi Hostinger KVM 2: 2 vCPU, 8 GB RAM, 100 GB NVMe, server Malaysia latensi ~42 ms).

### E. WHEN — Kapan & Bagaimana Kronologi Evolusi Proyek?
1. **Tahap 1 — Fondasi Monorepo *PragmaLens*:** Inisiasi struktur FastAPI + React/Vite, skema 11 kategori taksonomi, keamanan OWASP, modul awal *Paralinguistic Quest*, dan purwarupa detektor berbasis Gemini API.
2. **Tahap 2 — Pembangunan Pipeline ML Lokal (Migrasi Lepas dari Gemini API):** Pembersihan dataset kuantitatif `49.720 → 24.175` baris unik, pelatihan baseline TF-IDF, eksperimen 2-tahap + deteksi 470 *label noise*, fine-tuning **IndoBERT** dan **IndoBERTweet** di Google Colab, penambahan detektor paralinguistik dari temuan kualitatif, ekspor ONNX Int8, serta publikasi ke Hugging Face Hub & Space.
3. **Tahap 3 — Rebranding ke *ASIK!* & Redesain Bauhaus + Geo-Squad:** Transformasi identitas visual menjadi **ASIK! (Ruang Santun, Telkom University)** dengan sistem desain Light-First Bauhaus + Deep Navy Dark Mode, 100% font variabel self-hosted **`Allo`**, penciptaan **11 maskot SVG interaktif Geo-Squad** (1 maskot per kategori), integrasi *Apple Emoji* global, upgrade Hero Spectrum Arch editorial, serta peningkatan Quest 3-step & *Collectible Wrapped Card*.
4. **Tahap 4 — Migrasi Supabase PostgreSQL & *Human-in-the-Loop Active Learning*:** Migrasi database ke Supabase PostgreSQL (9 tabel + RLS penuh), pembangunan mekanisme koreksi label publik, antrean review peneliti, ekspor CSV/JSONL, **36 aturan starter Auto-Label 2-Lapis**, serta optimasi **in-memory cache 120 detik** (memangkas waktu inferensi 5 sampel menjadi ~0,7 detik).
5. **Tahap 5 — Branding Model `BahasaAsik` & Peningkatan UX Keterbacaan:** Penamaan resmi model ke **`BahasaAsik`**, perbaikan balon dialog Geo-Squad via Portal viewport-aware agar tidak terpotong tepi kartu, visualisasi ramping **bar probabilitas Top-3** & **chip sinyal paralinguistik**, animasi loading **kaca pembesar Geo-Ekspresi**, serta pop-up edukatif interaktif (`BahasaAsikModal`) yang menjelaskan asal data & 3 tahap cara kerja model.

### F. HOW — Bagaimana Proyek Ini Dibuat?
Proyek dibangun dengan pendekatan **rekayasa perangkat lunak modular & riset ilmiah yang terukur**:
- **Kolaborasi Git Terstruktur:** Setiap fitur besar dikembangkan di branch terpisah (`feat/ml-pipeline`, `feat/fe-branding`, `feat/supabase-db`, `feat/update-fe`) dan disatukan lewat Pull Request dengan aturan sinkronisasi dokumentasi & dependensi wajib (`AGENTS.md`).
- **Integritas Data Riset:** Pemisahan *Test Set* (`4.835` baris, 20% *stratified*) dikunci sejak awal (`random_state=42`) dan tidak pernah disentuh saat pembersihan *label noise* maupun pelatihan, sehingga perbandingan antar-model benar-benar jujur dan objektif.
- **Desain Inklusif & Aksesibel:** Palet warna memenuhi kontras WCAG 2.2 AA di mode terang maupun gelap, menghormati `prefers-reduced-motion`, dan menjaga kesederhanaan antarmuka agar pengguna tidak kelebihan informasi (*cognitive overload*).

---

## 3. Taksonomi Resmi 11 Kategori & 11 Maskot Geo-Squad

Berdasarkan korpus kuantitatif **Data Kuanti Utama.xlsx** (`24.175` teks unik bersih: **12.652 Kesopanan [52,33%]** dan **11.523 Ketidaksopanan [47,67%]**), setiap kategori memiliki definisi resmi dan maskot Geo-Squad tersendiri:

| Kode | Kategori Utama | Nama Kategori | Maskot Geo-Squad | Sampel Korpus | Proporsi | Deskripsi Singkat |
| :---: | :--- | :--- | :--- | ---: | ---: | :--- |
| **01** | Kesopanan | **Kesopanan positif** | **Sapa** *(Kapsul Mint)* | 10.879 | 45,00% | Tuturan ramah, apresiasi, dukungan, solidaritas, pujian tulus. |
| **02** | Kesopanan | **Kesopanan negatif** | **Rama** *(Awan Sky)* | 1.773 | 7,33% | Tuturan formal, permohonan maaf, mitigasi, menjaga ruang lawan tutur. |
| **03** | Ketidaksopanan | **Sarkastik** | **Sindi** *(Segitiga Cobalt)* | 490 | 2,03% | Sindiran tajam yang membalikkan makna literal untuk mencemooh. |
| **04** | Ketidaksopanan | **Menghina** | **Cemo** *(Berlian Rose)* | 2.595 | 10,73% | Serangan personal, makian, atau pelabelan merendahkan martabat. |
| **05** | Ketidaksopanan | **Ironi** | **Roni** *(Slab Periwinkle)* | 25 | 0,10% | Kontras antara harapan/pernyataan literal dengan realitas menyindir. |
| **06** | Ketidaksopanan | **Memarahi** | **Bara** *(Bintang-blob Merah)* | 950 | 3,93% | Kemarahan langsung, bentakan, nada perintah kasar/agresif. |
| **07** | Ketidaksopanan | **Teguran** | **Tegu** *(Blok Amber)* | 738 | 3,05% | Peringatan atau koreksi langsung bernada tegas/keras. |
| **08** | Ketidaksopanan | **Kritik berlebihan** | **Ceci** *(Trapesium Magenta)* | 237 | 0,98% | Kritik tidak proporsional, menghakimi ekstrem tanpa solusi. |
| **09** | Ketidaksopanan | **Provokatif** | **Pantik** *(Api Oranye)* | 389 | 1,61% | Ujaran pancingan, hasutan, atau tantangan pememicu konflik. |
| **10** | Ketidaksopanan | **Keluhan/emosional** | **Sambat** *(Tetesan Violet)* | 5.935 | 24,55% | Luapan frustrasi, keluhan, atau kekecewaan emosional negatif. |
| **11** | Ketidaksopanan | **Bahasa berulang** | **Gema** *(Blob 3 Bukit Pink)* | 164 | 0,68% | Pengulangan kata/huruf/tanda baca atau spam yang menekan. |

---

## 4. Arsitektur Keseluruhan Sistem

### Diagram Arsitektur End-to-End

```mermaid
flowchart TB
    subgraph Client ["Browser Pengguna / Peneliti"]
        FE["Frontend React 19 + Vite + Tailwind v4 + Framer Motion"]
        UI_PUB["Landing Page • LiveDemoWidget • BahasaAsikModal • Quest 3-Step"]
        UI_DASH["Dashboard Peneliti • Batch CSV/Excel • Chi-Square • Active Learning"]
        FE --> UI_PUB
        FE --> UI_DASH
    end

    FE -->|"HTTPS JSON + HttpOnly JWT Cookie"| API["FastAPI Backend (backend/app/main.py)"]

    subgraph Backend ["Lapisan Backend & Keamanan (backend/app/)"]
        SEC["OWASP Security • CORS • RBAC • SlowAPI Rate Limit"]
        R_AUTH["routers/auth.py"]
        R_BATCH["routers/batch.py"]
        R_QUEST["routers/quest.py"]
        R_FB["routers/feedback.py"]
        STAT["Chi-Square Engine (SciPy)"]
        AN["HybridPragmaLensAnalyzer + In-Memory Cache (TTL 120s)"]

        API --> SEC
        SEC --> R_AUTH
        SEC --> R_BATCH
        SEC --> R_QUEST
        SEC --> R_FB
        SEC --> STAT
        SEC --> AN
    end

    subgraph AI ["Mesin AI Lokal BahasaAsik (services/local_ml.py)"]
        ML["LocalMLEngine Singleton (CPU Thread-Safe)"]
        BERT["IndoBERTweet Fine-Tuned (model.safetensors)"]
        PARA["Detektor Paralinguistik (Capslock, Emoji, Partikel, Mitigasi)"]
        ML --> BERT
        ML --> PARA
    end

    subgraph Storage ["Penyimpanan & Eksternal"]
        DB[("Supabase PostgreSQL 17.12 (9 Tabel + RLS Aktif)")]
        HF["Hugging Face Hub (satriaasli/pragmalens-indobertweet)"]
    end

    AN -->|"1. Auto-Label & 2. Verified KB (Cache)"| DB
    AN -->|"3. Contextual ML + Top-3 Softmax"| ML
    BERT -.->|"Auto-download jika bobot lokal belum ada"| HF
    R_AUTH --> DB
    R_BATCH --> DB
    R_QUEST --> DB
    R_FB -->|"Tulis Koreksi / Approve Rule + Invalidasi Cache"| DB
```

### A. Arsitektur Backend (`backend/`)
Dibangun menggunakan **FastAPI**, **SQLAlchemy 2.0**, **Pydantic v2**, **PyTorch & Hugging Face Transformers**, serta **SciPy** (uji statistik).
- **Koneksi Database (`app/database.py`):** Mendukung **Supabase PostgreSQL** via driver `psycopg[binary]` (`psycopg` v3) dengan auto-normalisasi URI (`postgresql://` → `postgresql+psycopg://`) dan `pool_pre_ping=True`, serta fallback otomatis ke SQLite lokal bila `DATABASE_URL` belum diisi.
- **Skema 9 Tabel Database (`app/models.py` — seluruhnya aktif dengan RLS di Supabase):**
  1. `users` — Akun autentikasi (`admin`, `researcher`, `guest`) dengan hash `bcrypt`.
  2. `projects` — Pengelompokan ruang kerja proyek penelitian.
  3. `analysis_results` — Riwayat hasil analisis teks (termasuk catatan validasi peneliti).
  4. `knowledge_base` — Kamus terverifikasi awal (`3.441` entri dari korpus riset) + frekuensi kemunculan.
  5. `quest_questions` — Bank soal *Paralinguistic Quest* (`20` soal awal + usulan moderasi).
  6. `quest_responses` — Jawaban responden Quest untuk *Quick Count* & analitik.
  7. `audit_logs` — Jejak audit keamanan, login, perubahan label, dan moderasi.
  8. `label_feedbacks` — Antrean koreksi label dari pengguna publik & peneliti (*Active Learning*).
  9. `auto_label_rules` — Aturan **Auto-Label 2-Lapis** (`exact` dan `phrase_combo`, diawali `36` aturan terkurasi) beserta `hit_count`.
- **Keamanan (Standar OWASP):**
  - Autentikasi **JWT di dalam `HttpOnly` Cookie** (mencegah pencurian token lewat XSS).
  - **RBAC** 3 tingkat (`admin`, `researcher`, `guest`).
  - **Rate Limiting** (`slowapi`) pada endpoint publik seperti `/api/demo/analyze` dan `/api/feedback` (`15 req/menit`).
  - **Anti-CSV Injection** pada seluruh fitur ekspor CSV/Excel/JSONL (menetralkan awalan berbahaya `=`, `+`, `-`, `@`).
  - **Row Level Security (RLS)** aktif di seluruh 9 tabel publik PostgreSQL Supabase.

### B. Arsitektur Frontend (`frontend/`)
Dibangun menggunakan **React 19 + Vite**, **Tailwind CSS v4**, **Framer Motion**, dan **Lucide React**.
- **Sistem Desain (`DESIGN.md`):** Light-First Geometris Bauhaus (`#F7FCFF` latar, `#1A2347` Deep Navy, `#3B5BFF` Electric Cobalt, `#1CE3C8` Mint) dengan Deep Navy Dark Mode opsional, serta 100% font variabel self-hosted **`Allo`**.
- **Halaman & Komponen Kunci:**
  - `LandingPage.jsx`: Hero editorial baru dengan *Spectrum Arch* & *dynamic pill avatars*, strip telemetri animasi, `TaxonomyMarqueeStrip`, `LiveDemoWidget`, `BentoShowcase`, dan `TaxonomyExplorer`.
  - `LiveDemoWidget.jsx`: 1 Input Bar publik tanpa login → menampilkan maskot Geo-Squad reaktif, kutipan tersorot, **chip sinyal paralinguistik**, **bar distribusi probabilitas Top-3 ramping** (klik alternatif langsung mengisi form koreksi), ringkasan anti-duplikasi, dan panel **Koreksi Label**.
  - `GeoSquadAvatar.jsx`: 11 maskot SVG Bauhaus animasi dengan *cursor gaze tracking*, kedipan mata alami, *poke squash-and-stretch*, dan balon dialog via **`createPortal` viewport-aware** (`z-[9999]`, anti-terpotong tepi kartu).
  - `BahasaAsikModal.jsx`: Modal edukasi interaktif (diakses dengan mengeklik teks/badge **`BahasaAsik`** di halaman mana saja) yang menampilkan simulasi animasi 3 tahap cara kerja model & asal data riset Telkom University.
  - `MotionPrimitives.jsx`: Memuat **`AiScanningOverlay`** berupa animasi kaca pembesar (*loupe*) yang menyapu 5 karakter Geo-Squad saat sistem memindai ekspresi.
  - `QuestPage.jsx`, `QuestPersonaCard.jsx`, & `WrappedStageBackdrop.jsx`: Simulasi Quest 3 langkah (pemilihan dari 11 maskot dengan sistem lock/unlock → 5 ronde kontekstual + streak → *Collectible Wrapped Card* dengan efek foil 2D & ekspor PNG + ekspor telemetri CSV siap SPSS).
  - `DashboardPage.jsx` & `components/dashboard/*`: Input teks massal / upload CSV–Excel (`InputCard`), kartu hasil & edit label (`ResultCard`, `EditLabelModal`), grafik distribusi & uji **Chi-Square** (`AnalyticsSection`, `KpiSummaryRow`), serta tab kurasi **Active Learning & Auto-Label Rules** (`AiLearnedMemoryTab`).

---

## 5. Pembangunan Model AI `BahasaAsik` (ML Pipeline)

Model **`BahasaAsik`** dibangun secara sistematis melalui 8 tahap skrip di folder `backend/ml/` tanpa bergantung pada API LLM eksternal.

### Diagram Pipeline Pembuatan Model

```mermaid
flowchart LR
    RAW["Data Kuanti Utama.xlsx (49.720 baris mentah)"] --> S1["01_explore_and_clean.py (Deduplikasi & Resolusi Konflik)"]
    S1 --> CLEAN["dataset_clean.csv (24.175 teks unik)"]
    CLEAN --> SPLIT["Stratified Split 80/20 (random_state=42)"]
    SPLIT --> TR["Data Latih (19.340 baris)"]
    SPLIT --> TE["Data Uji Terkunci (4.835 baris)"]
    TR --> S4["04_improve_and_2stage.py (Deteksi 470 Noise OOF 5-Fold)"]
    S4 --> TR_CLEAN["Data Latih Bersih (18.870 baris)"]
    TR_CLEAN --> S2["02_train_baseline.py (TF-IDF + LogReg)"]
    TR_CLEAN --> S5["05_train_indobert_colab.ipynb (IndoBERT Base P1)"]
    TR_CLEAN --> S7["07_train_indobertweet_colab.ipynb (IndoBERTweet • GPU T4)"]
    S7 -->|"Evaluasi Jujur"| TE
    S7 --> WEIGHTS["indobertweet_pragmalens (PyTorch ~440 MB)"]
    WEIGHTS --> S8["08_export_onnx.py (ONNX Int8 ~110 MB)"]
    WEIGHTS --> HUB["Hugging Face Hub (satriaasli/pragmalens-indobertweet)"]
    S8 --> SPACE["Hugging Face Space (Inferensi Browser)"]
```

### Tahap Demi Tahap Cara Build Model

1. **Eksplorasi & Pembersihan Data (`01_explore_and_clean.py`):**
   - Membaca seluruh sheet bulanan dari `backend/data/Data Kuanti Utama.xlsx` (`49.720` baris valid).
   - Ditemukan `23.602` grup teks duplikat dan `8.154` grup konflik label antar-sheet. Skrip menyelesaikan `7.421` konflik menggunakan prioritas sheet bulanan terkurasi dan menghasilkan **`24.175` teks unik bersih** (`median = 13 kata`, `p95 = 44 kata`).
2. **Pembagian Data Anti-Leakage (*Stratified 80/20*):**
   - Dataset dibagi konsisten dengan `random_state=42` dan `stratify=y` menjadi **`19.340` Data Latih** dan **`4.835` Data Uji (*Test Set*)**. Data uji dikunci total untuk evaluasi akhir seluruh eksperimen.
3. **Deteksi *Label Noise* Ekstrem (`04_improve_and_2stage.py`):**
   - Menggunakan 5-fold *Out-of-Fold* (OOF) pada data latih untuk mendeteksi `470` baris dengan kontradiksi label ekstrem (contoh: teks `"Ah tolol ni"` atau `"stress anjir"` yang keliru terlabel *Kesopanan positif*). Baris noise ini **hanya dihapus dari data latih** (`18.870` baris tersisa); data uji tetap murni 100%.
4. **Baseline & Eksperimen Pembanding (`02_train_baseline.py`, `05_train_indobert_colab.py`):**
   - Melatih **TF-IDF (kata + karakter + fitur paralinguistik) + Logistic Regression Balanced** sebagai baseline cepat sekaligus fallback ringan (`pragmalens_baseline.joblib`).
   - Melakukan fine-tuning **`indobenchmark/indobert-base-p1`** di GPU T4 Google Colab sebagai pembanding Transformer bahasa Indonesia umum.
5. **Fine-Tuning Model Utama **`BahasaAsik`** (`07_train_indobertweet_colab.py`):**
   - **Pretrained Base:** **`indolem/indobertweet-base-uncased`** — dipilih karena sejak awal dilatih pada jutaan tweet Bahasa Indonesia sehingga jauh lebih peka terhadap singkatan, bahasa gaul, ejaan non-baku, dan struktur media sosial X dibandingkan IndoBERT biasa.
   - **Penanganan Ketimpangan Kelas:** Menggunakan `WeightedTrainer` kustom dengan `nn.CrossEntropyLoss` berbobot **akar kuadrat *inverse frequency* ternormalisasi** ($\sqrt{N / (11 \cdot n_c)}$) agar kelas minoritas (Sarkastik, Ironi, Kritik berlebihan) tetap dipelajari tanpa merusak stabilitas gradien.
   - **Hyperparameter Utama:** `max_length = 160` token (mencakup >99% panjang tweet), `num_train_epochs = 4`, `per_device_train_batch_size = 32`, `learning_rate = 3e-5`, `weight_decay = 0.01`, `warmup_steps = 150`, `fp16` mixed precision, `EarlyStoppingCallback(patience=2)`, pemilihan checkpoint terbaik berdasarkan `weighted_f1` pada 10% *validation split* (`1.887` baris).
   - **Waktu Pelatihan:** `2.580,7 detik` (~43 menit) di **GPU NVIDIA Tesla T4** (Google Colab).
6. **Ekspor ONNX & Publikasi (`08_export_onnx.py`):**
   - Bobot PyTorch (`model.safetensors`, ~440 MB) diunggah ke Hugging Face Hub (`satriaasli/pragmalens-indobertweet`) agar backend FastAPI pada mesin baru bisa mengunduh otomatis.
   - Model juga dikuantisasi ke **ONNX Int8 (~110 MB)** agar dapat berjalan langsung di browser melalui Transformers.js pada demo publik `hf_space/`.

### Hasil Evaluasi Objektif (pada `4.835` Data Uji Terkunci)

| Model | Akurasi 2 Kelas *(Sopan vs Tdk)* | F1 2 Kelas | Akurasi 11 Kelas | Weighted F1 | Macro F1 | Peran di Sistem |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| TF-IDF + Logistic Regression (`Balanced`) | 80,60% | 80,17% | 62,09% | 62,98% | 32,62% | Fallback darurat lokal |
| 2-Stage (`Cleaned + Unweighted 2B`) | 81,16% | 78,54% | 65,79% | 62,86% | 27,61% | Eksperimen arsitektur |
| IndoBERT (`indobert-base-p1`) | 82,67% | 81,96% | 64,67% | 64,92% | 33,31% | Eksperimen pembanding |
| **IndoBERTweet (`BahasaAsik`)** | **84,72%** | **84,07%** | **67,86%** | **67,87%** | **37,90%** | **Model Aktif Utama** |

> *(Catatan: Pada evaluasi validation internal saat fine-tuning di Colab, IndoBERTweet mencapai puncak akurasi validasi ~71,9%, sedangkan pada evaluasi holdout test set murni yang belum pernah tersentuh nilainya 67,86% untuk 11 kelas dan 84,72% untuk 2 kelas utama.)*

---

## 6. Cara Kerja Sistem (Alur Operasional End-to-End)

### A. Alur Analisis 1 Kalimat / Batch (`HybridPragmaLensAnalyzer`)

```mermaid
sequenceDiagram
    actor User as Pengguna / Peneliti
    participant FE as Frontend (LiveDemo / Dashboard)
    participant API as FastAPI Analyzer + Cache (120s)
    participant ML as LocalMLEngine (BahasaAsik + Paralinguistik)
    participant DB as Supabase PostgreSQL

    User->>FE: Ketik kalimat / upload CSV & klik Analisis
    FE->>API: POST /api/demo/analyze atau /api/analyze
    API->>API: Cek Lapis 1: Auto-Label Rules (Exact -> Phrase Combo) dari Cache
    alt Cocok Aturan Auto-Label
        API-->>FE: Label Terkurasi (95–98%) + Sinyal Paralinguistik
    else Tidak Cocok Auto-Label
        API->>API: Cek Lapis 2: Verified Knowledge Base Exact Match (3.441+ pola)
        alt Cocok Exact Match KB
            API-->>FE: Label Kamus Terverifikasi (98%) + Sinyal Paralinguistik
        else Belum Ada di KB (Kalimat / Slang Baru)
            API->>ML: Jalankan Softmax 11 Kelas (IndoBERTweet) + analyze_paralinguistics()
            ML-->>API: Top-1 Label + Top-3 Probabilitas + Chip Paralinguistik + Highlight
            API-->>FE: Hasil BahasaAsik + top_predictions + paralinguistic_signals
        end
    end
    FE-->>User: Tampilkan Maskot Geo-Squad, Bar Top-3, Chip Sinyal & Tombol Koreksi
    opt Pengguna Mengirim Koreksi Label
        User->>FE: Pilih kategori seharusnya + catatan & klik Kirim
        FE->>API: POST /api/feedback
        API->>DB: Simpan ke tabel label_feedbacks (status: pending)
    end
```

Ringkasan **4 Lapisan Mesin Inferensi**:
1. **Lapis 1 — Auto-Label 2-Lapis Terkurasi (`auto_label_rules`):** Mengecek aturan aktif dari peneliti — pertama kecocokan kalimat penuh ter-normalisasi (`exact`, keyakinan `98%`), kedua kombinasi frasa multi-kata/sinonim (`phrase_combo`, mis. `keren banget + baru datang|telat`, keyakinan `95%`) yang aman dari salah tangkap kata tunggal. Lapisan ini secara presisi menutupi keterbatasan jumlah sampel kelas minoritas seperti Sarkasme dan Ironi.
2. **Lapis 2 — Verified Knowledge Base (`3.441+` pola):** Pencocokan persis (*O(1) hash lookup*) dari cache memori ber-TTL 120 detik (sehingga tidak membebani koneksi jaringan Supabase di setiap permintaan; analisis 5 sampel hangat selesai dalam **~0,7 detik**).
3. **Lapis 3 — Inferensi Model Lokal `BahasaAsik` (IndoBERTweet):** Untuk kalimat bebas atau slang baru, tokenizer mengonversi teks (maks 160 token) → inferensi CPU PyTorch (`OMP_NUM_THREADS=1`, `MKL_NUM_THREADS=1` agar hemat RAM) → **Softmax 11 kelas** → mengembalikan prediksi utama plus **Top-3 probabilitas** (`top_predictions`).
4. **Lapis 4 — Detektor Paralinguistik & Kualitatif:** Mendeteksi rasio **CAPSLOCK dominan** (≥55% huruf kapital), **Emoji** (positif `🙏❤️😊`, negatif `🤬😡🙄`, multitafsir `🙂😂😉`), **Partikel wacana Indonesia** (`sih`, `kok`, `doang`, `dong`, `deh`, `lah`), dan **Penanda mitigasi** (`mohon maaf`, `terima kasih`, `izin`, `punten`). Hasilnya ditampilkan sebagai sorotan frasa (*highlight*) dan chip sinyal ringkas.

### B. Alur *Human-in-the-Loop Active Learning*
1. Di hasil analisis (*Live Demo* atau *Dashboard*), pengguna bisa mengklik alternatif di bar probabilitas Top-3 atau tombol **Koreksi Label**.
2. Data (teks asli, prediksi model, keyakinan, koreksi user, dan catatan) tersimpan ke tabel `label_feedbacks` di Supabase.
3. Peneliti membuka tab **Memori & Active Learning** di Dashboard → meninjau antrean → klik **Approve** (opsional langsung menjadikannya aturan `auto_label_rules` tipe `exact` atau `phrase_combo` sehingga sistem langsung "belajar" detik itu juga dan cache otomatis di-refresh).
4. Kapan pun peneliti siap melatih ulang model **`BahasaAsik` v2**, seluruh koreksi berstatus `approved` dapat diekspor satu klik ke **CSV** atau **JSONL** (`GET /api/feedback/export`).

### C. Alur *Paralinguistic Quest* & Dashboard Riset
- **Quest 3 Langkah:** Pengguna memilih 1 dari 11 maskot Geo-Squad → menyelesaikan 5 ronde skenario sosial media nyata (dengan sistem streak, konteks budaya, dan penjelasan langsung) → mendapatkan **Collectible Wrapped Card** personal yang dapat diekspor ke PNG, sementara jawaban terekam untuk *Quick Count* dan ekspor CSV SPSS.
- **Dashboard Peneliti:** Mendukung analisis massal (paste hingga 100 baris atau upload `.csv`/`.xlsx` hingga 5 MB), visualisasi distribusi 11 kategori, pengujian statistik **Chi-Square Goodness-of-Fit** ($\chi^2$ & *p-value* via SciPy), serta ekspor hasil olahan.

---

## 7. Menjalankan Proyek Secara Lokal & Dokumen Terkait

### Perintah Menjalankan Lokal
1. **Backend FastAPI (Port `8000`):**
   ```powershell
   cd backend
   pip install -r requirements.txt
   $env:OMP_NUM_THREADS="1"; $env:MKL_NUM_THREADS="1"
   python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   *(Pastikan `backend/.env` sudah berisi `DATABASE_URL` Supabase atau biarkan kosong untuk fallback SQLite lokal. Bobot `BahasaAsik` akan otomatis dimuat dari `backend/ml/artifacts/indobertweet_pragmalens/` atau diunduh otomatis dari Hugging Face Hub.)*

2. **Frontend React/Vite (Port `5173`):**
   ```powershell
   cd frontend
   npm install
   npm run dev -- --host 127.0.0.1 --port 5173
   ```

3. **Uji Cepat Model di Terminal:**
   ```powershell
   cd backend
   python ml/06_compare_models.py --model indobertweet --samples
   ```

### Daftar Dokumen Pendukung di Repositori
- [ARSITEKTUR.md](ARSITEKTUR.md) — Peta direktori, daftar endpoint API, dan ringkasan arsitektur teknis harian.
- [DESIGN.md](DESIGN.md) — Panduan sistem desain Bauhaus, palet warna WCAG AA, tipografi `Allo`, dan aturan aksesibilitas.
- [backend/ml/README.md](backend/ml/README.md) — Referensi teknis skrip eksperimen ML (`01`–`08`) dan penyiapan bobot model.
- [AGENTS.md](AGENTS.md) — Aturan wajib sinkronisasi dokumentasi, dependensi, dan keamanan repositori bagi AI Agent.
