---
title: ASIK! BahasaAsik Backend API
emoji: 🧠
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: FastAPI + BahasaAsik (IndoBERTweet) & Supabase API for ASIK!
---

# ASIK! / BahasaAsik Backend API (Telkom University)

Backend resmi untuk platform **ASIK! (Arena Simulasi Interaksi & Komunikasi — Ruang Santun, Ilmu Komunikasi Telkom University)**.

- **Health Check:** `/health`
- **Interactive API Docs (Swagger UI):** `/docs`
- **Live Text Analysis:** `POST /api/demo/analyze`
- **Model AI:** [`satriaasli/pragmalens-indobertweet`](https://huggingface.co/satriaasli/pragmalens-indobertweet) (`BahasaAsik`)

## Konfigurasi Secrets (Settings → Variables and secrets)
- `DATABASE_URL`: URI PostgreSQL Supabase (Session Pooler)
- `JWT_SECRET_KEY`: Kunci rahasia JWT (minimal 32 karakter acak)
- `ALLOWED_ORIGINS` *(opsional)*: Daftar origin frontend tambahan dipisahkan koma
