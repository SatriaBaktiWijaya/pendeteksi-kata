# PragmaLens

Aplikasi web analisis kesantunan (*politeness*) dan sentimen pragmatik teks Bahasa Indonesia untuk riset Ilmu Komunikasi.

## Struktur Monorepo

- `backend/` — API Python FastAPI dengan integrasi Google Gemini API (Structured JSON Output).
- `frontend/` — Antarmuka web (akan dikerjakan pada tahap berikutnya menggunakan Vite + React/TypeScript).

## Menjalankan Backend (Tahap 1)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Isi GEMINI_API_KEY di backend/.env
uvicorn app.main:app --reload --port 8000
```

Dokumentasi interaktif Swagger UI tersedia di `http://localhost:8000/docs`.
