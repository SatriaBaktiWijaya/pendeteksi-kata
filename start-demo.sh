#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# PragmaLens / Civica — One-Command Demo Launcher (Cloudflare Quick Tunnel)
# - Menjaga database lokal backend/pragmalens.db (tidak pernah ditimpa)
# - Menjalankan FastAPI (127.0.0.1:8000) + Vite Proxy (127.0.0.1:5173)
# - Membuka 1 URL publik HTTPS (https://*.trycloudflare.com) via cloudflared
# - Membersihkan semua proses otomatis saat Ctrl+C
# ==============================================================================

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="${ROOT_DIR}/backend"
FRONTEND_DIR="${ROOT_DIR}/frontend"
DB_FILE="${BACKEND_DIR}/pragmalens.db"

export PATH="${HOME}/.local/bin:${PATH}"

if ! command -v cloudflared >/dev/null 2>&1; then
  echo "[ERROR] cloudflared belum terpasang di PATH atau ~/.local/bin/cloudflared."
  exit 1
fi

if [[ ! -f "${DB_FILE}" ]]; then
  echo "[WARN] ${DB_FILE} belum ditemukan. Database akan dibuat otomatis oleh backend."
else
  DB_SIZE="$(du -h "${DB_FILE}" | awk '{print $1}')"
  echo "[OK] Menggunakan database lokal: ${DB_FILE} (${DB_SIZE}, tidak ditimpa)."
fi

BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo ""
  echo "==> Menghentikan semua layanan demo PragmaLens..."
  if [[ -n "${FRONTEND_PID}" ]] && kill -0 "${FRONTEND_PID}" 2>/dev/null; then
    kill "${FRONTEND_PID}" 2>/dev/null || true
  fi
  if [[ -n "${BACKEND_PID}" ]] && kill -0 "${BACKEND_PID}" 2>/dev/null; then
    kill "${BACKEND_PID}" 2>/dev/null || true
  fi
  wait 2>/dev/null || true
  echo "==> Semua proses demo sudah bersih."
}

trap cleanup EXIT INT TERM

echo "==> [1/3] Menyalakan FastAPI Backend di http://127.0.0.1:8000 ..."
(
  cd "${BACKEND_DIR}"
  exec .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
) &
BACKEND_PID=$!

# Tunggu backend siap
for i in $(seq 1 25); do
  if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1; then
    echo "    [OK] Backend siap: $(curl -fsS http://127.0.0.1:8000/health)"
    break
  fi
  sleep 0.5
done

echo "==> [2/3] Menyalakan Vite Frontend (Single-Origin Proxy) di http://127.0.0.1:5173 ..."
(
  cd "${FRONTEND_DIR}"
  exec npm run dev -- --host 127.0.0.1 --port 5173
) &
FRONTEND_PID=$!

# Tunggu Vite siap
for i in $(seq 1 25); do
  if curl -fsS http://127.0.0.1:5173/ >/dev/null 2>&1; then
    echo "    [OK] Frontend Vite siap di http://127.0.0.1:5173"
    break
  fi
  sleep 0.5
done

echo "==> [3/3] Membuka Cloudflare Quick Tunnel (HTTPS Publik)..."
echo "    Tekan Ctrl+C kapan saja untuk mematikan seluruh layanan."
echo ""

cloudflared tunnel --no-autoupdate --url http://127.0.0.1:5173
