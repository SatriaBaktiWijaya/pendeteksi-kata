#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Safe Quick-Deploy Script — Civica / PragmaLens (Server 172.197.160.49)
# - Menjaga pragmalens.db lokal agar TIDAK tertimpa jika sudah ada data
# - Hanya menjalankan seed_dataset.py & seed_quest.py bila tabel masih kosong
# - Membangun frontend/dist dengan relative API path (/api) untuk Nginx
# ==============================================================================

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="${ROOT_DIR}/backend"
FRONTEND_DIR="${ROOT_DIR}/frontend"
DB_PATH="${BACKEND_DIR}/pragmalens.db"

echo "==> [1/4] Menyiapkan Python virtual environment & dependency backend..."
cd "${BACKEND_DIR}"
if [[ ! -d ".venv" ]]; then
  python3 -m venv .venv
fi
.venv/bin/pip install --upgrade pip -q
.venv/bin/pip install -r requirements.txt -q

if [[ ! -f ".env" ]]; then
  cp .env.example .env
  echo "[PERINGATAN] backend/.env baru dibuat dari .env.example."
  echo "             WAJIB isi GEMINI_API_KEY & JWT_SECRET_KEY di ${BACKEND_DIR}/.env!"
fi

echo "==> [2/4] Memeriksa database SQLite (pragmalens.db) tanpa menimpa data lokal..."
.venv/bin/python - <<'PYEOF'
from pathlib import Path
from app.database import SessionLocal, init_db
from app.models import KnowledgeBase, QuestQuestion
from app.security import ensure_default_users

init_db()
with SessionLocal() as db:
    ensure_default_users(db)
    kb_count = db.query(KnowledgeBase).count()
    quest_count = db.query(QuestQuestion).count()

print(f"DB_KB_COUNT={kb_count}")
print(f"DB_QUEST_COUNT={quest_count}")
PYEOF

KB_COUNT="$(.venv/bin/python -c "from app.database import SessionLocal; from app.models import KnowledgeBase; db=SessionLocal(); print(db.query(KnowledgeBase).count()); db.close()")"
QUEST_COUNT="$(.venv/bin/python -c "from app.database import SessionLocal; from app.models import QuestQuestion; db=SessionLocal(); print(db.query(QuestQuestion).count()); db.close()")"

if [[ "${KB_COUNT}" -eq 0 ]]; then
  echo "    knowledge_base masih kosong -> menjalankan seed_dataset.py..."
  .venv/bin/python seed_dataset.py
else
  echo "    [AMAN] knowledge_base sudah berisi ${KB_COUNT} pola (tidak ditimpa)."
fi

if [[ "${QUEST_COUNT}" -eq 0 ]]; then
  echo "    quest_questions masih kosong -> menjalankan seed_quest.py..."
  .venv/bin/python seed_quest.py
else
  echo "    [AMAN] quest_questions sudah berisi ${QUEST_COUNT} soal (tidak ditimpa)."
fi

echo "==> [3/4] Membangun Frontend Production Bundle (frontend/dist)..."
cd "${FRONTEND_DIR}"
npm ci --no-audit --no-fund || npm install --no-audit --no-fund
# Kosongkan VITE_API_URL agar build memakai relative path (/api) lewat Nginx
VITE_API_URL="" npm run build

echo "==> [4/4] Ringkasan Verifikasi:"
echo "    - Database : ${DB_PATH} (KB=${KB_COUNT} pola, Quest=${QUEST_COUNT} soal)"
echo "    - Frontend : ${FRONTEND_DIR}/dist siap di-serve oleh Nginx"
echo "    - Langkah selanjutnya: restart service systemd & reload Nginx."
