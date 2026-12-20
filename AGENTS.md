---
description: Aturan wajib bagi AI Agent di repositori ASIK! untuk menjaga dokumentasi Markdown dan file dependensi tetap sinkron setelah setiap perubahan.
---

# Aturan Kerja AI Agent — ASIK! (Telkom University)

Setiap kali AI Agent selesai mengerjakan fitur, perbaikan bug, perubahan model ML, atau refactor di repositori ini, agent **WAJIB** menjalankan daftar periksa berikut sebelum mengakhiri tugas atau melakukan commit:

## 1. Wajib Sinkronisasi Dokumentasi (`.md`)
Periksa dan perbarui file Markdown terkait agar selalu mencerminkan kondisi kode terbaru:
- **`ARSITEKTUR.md`** — Wajib diperbarui setiap ada perubahan struktur folder, alur inferensi ML, endpoint API baru/diubah, skema database, atau perubahan halaman/komponen utama frontend.
- **`DESIGN.md`** — Wajib diperbarui setiap ada perubahan token warna, tipografi, komponen visual utama, atau aturan sistem desain frontend.
- **`backend/ml/README.md`** — Wajib diperbarui setiap ada skrip ML baru, perubahan pipeline pelatihan, pembaruan metrik evaluasi (`artifacts/*_metrics.json`), atau perubahan cara memuat bobot model (lokal / Hugging Face).
- **`README.md`** — Wajib diperbarui jika cara instalasi, environment variable, atau perintah menjalankan proyek berubah.

## 2. Wajib Sinkronisasi Dependensi (`requirements.txt` & `package.json`)
- **Backend (`backend/requirements.txt`):** Setiap kali meng-install, menambah, mengganti, atau menghapus library Python yang dipakai di `backend/app/` atau `backend/ml/`, segera perbarui `backend/requirements.txt`.
- **Frontend (`frontend/package.json`):** Pastikan setiap paket baru di `frontend/` terpasang lewat `npm install` sehingga `package.json` dan `package-lock.json` tetap sinkron.

## 3. Aturan Keamanan & Repositori
- **Jangan pernah commit file biner besar atau rahasia:**
  - File model (`*.zip`, `*.joblib`, `model.safetensors`, folder `indobert_pragmalens/`, `indobertweet_pragmalens/`), file `.env`, dan database lokal (`*.db`) harus tetap di-ignore oleh `.gitignore`.
- **Jaga integritas data riset:**
  - Jangan mencampur data uji (*Test Set*) dengan data latih, dan jangan mengubah statistik korpus riset kuantitatif 2025 secara diam-diam.
- **Konfirmasi di ringkasan akhir:**
  - Setiap selesai bekerja pada perubahan kode yang berdampak pada arsitektur/dependensi, sebutkan secara singkat file `.md` dan/atau `requirements.txt` apa saja yang sudah diverifikasi atau diperbarui.
