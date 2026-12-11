# Pragmatic & Sentiment Text Analyzer (Repository Sementara)

> **Catatan:** Repository publik ini merupakan scaffold awal frontend (**React + Vite + Tailwind CSS**) sekaligus dokumentasi *Project Blueprint*. Nama resmi proyek dan arahan detail pengembangan akan diperbarui menyusul.

## 1. Identitas Sistem

- **Konsep:** Web-based Pragmatic & Sentiment Text Analyzer (Deteksi Sentimen, Kesantunan, & Gaya Bahasa Pragmatik Bahasa Indonesia).
- **Target Pengguna:** Dosen & Mahasiswa Ilmu Komunikasi (Riset Public Relations, Media Sosial, Jurnalistik, & Komunikasi Digital).
- **Tech Stack Rencana:**
  - **Frontend:** React + Vite + Tailwind CSS
  - **Backend:** Python FastAPI
  - **AI Engine:** LLM API Structured JSON
  - **Database:** PostgreSQL / MySQL

## 2. Taksonomi Label Deteksi (3 Level)

### Level 1 — Klasifikasi Utama
- Sopan Positif
- Sopan Negatif
- Tidak Sopan Positif
- Tidak Sopan Negatif
- Sopan Netral
- Santai/Kasar Netral
- Campuran (Mixed)

### Level 2 — Gaya Bahasa / Nuansa
- Apresiasi Tulus
- Kritik Halus (Eufemisme)
- Sarkasme
- Ironi
- Pasif-Agresif
- Backhanded Compliment
- Sinisme
- Penolakan Halus

### Level 3 — Indikator Risiko (Opsional)
- Ujaran Kebencian (Hate Speech)
- Cyberbullying
- Provokasi

## 3. Fitur Inti Siap Lapangan

1. **Single Analyzer + Explainable AI (XAI):** Deteksi instan teks satuan lengkap dengan *confidence score*, highlight frasa pemicu, dan alasan logis klasifikasi.
2. **Batch Processing (CSV/XLSX):** Upload ratusan–ribuan data komentar scraping, mapping kolom otomatis, dan proses background dengan progress bar.
3. **Dashboard Analitik Riset:** Visualisasi Matriks 2×2 interaktif, grafik distribusi gaya bahasa, word cloud per kategori, dan tren sentimen berbasis waktu.
4. **Human-in-the-Loop (Validasi Manual):** Peneliti dapat mengoreksi label hasil AI secara manual di tabel data, lalu dashboard otomatis menghitung tingkat akurasi AI vs manusia.
5. **Project Workspace & Export:** Pengelompokan data per judul riset, export `.csv`/`.xlsx` berkode numerik siap olah ke SPSS/R, serta export laporan ringkas `.pdf`.

## 4. Roadmap Eksekusi (3 Fase)

- **Fase 1:** Bangun API Backend (`/analyze`) dengan output JSON terstruktur & uji akurasi deteksi konteks (terutama *Sopan Negatif* & *Tidak Sopan Positif*).
- **Fase 2:** Bangun UI Frontend (Single Analyzer, Batch Upload CSV, & Dashboard Grafik).
- **Fase 3:** Integrasi Database (Manajemen Project, Fitur Koreksi Manual, & Export SPSS/PDF).

## Menjalankan Proyek Secara Lokal

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
```
