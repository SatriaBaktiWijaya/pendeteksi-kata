"""
Deploy ASIK! / BahasaAsik Backend ke Hugging Face Spaces (Docker SDK).
======================================================================
Mengunggah HANYA file runtime backend yang bersih (tanpa .env, *.db, data mentah,
atau bobot lokal besar) ke Docker Space `satriaasli/asik-backend`, lalu menyuntikkan
`DATABASE_URL` (dari backend/.env) dan `JWT_SECRET_KEY` sebagai Space Secrets aman.

Cara menjalankan:
    cd backend
    python deploy_hf_space.py
"""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import secrets
import shutil
import tempfile

from dotenv import dotenv_values
from huggingface_hub import HfApi

BACKEND_DIR = Path(__file__).resolve().parent
DEFAULT_REPO_ID = "satriaasli/asik-backend"

FILES_TO_COPY = [
    ("Dockerfile", "Dockerfile"),
    (".dockerignore", ".dockerignore"),
    ("requirements-hf.txt", "requirements-hf.txt"),
    ("HF_SPACE_README.md", "README.md"),
    ("seed_autolabel_rules.py", "seed_autolabel_rules.py"),
    ("seed_quest.py", "seed_quest.py"),
]


def stage_clean_bundle(stage_dir: Path) -> None:
    for src_name, dst_name in FILES_TO_COPY:
        src = BACKEND_DIR / src_name
        if not src.exists():
            raise FileNotFoundError(f"File wajib tidak ditemukan: {src}")
        shutil.copy2(src, stage_dir / dst_name)

    shutil.copytree(
        BACKEND_DIR / "app",
        stage_dir / "app",
        ignore=shutil.ignore_patterns("__pycache__", "*.pyc", "*.pyo", ".DS_Store"),
    )


def sync_space_secrets(api: HfApi, repo_id: str) -> None:
    env_file = BACKEND_DIR / ".env"
    env_values = dotenv_values(env_file) if env_file.exists() else {}

    database_url = (env_values.get("DATABASE_URL") or os.getenv("DATABASE_URL") or "").strip()
    if database_url:
        api.add_space_secret(repo_id=repo_id, key="DATABASE_URL", value=database_url)
        print("[SECRET] DATABASE_URL disinkronkan ke HF Space Secrets (Supabase PostgreSQL).")
    else:
        print("[WARN] DATABASE_URL tidak ditemukan di backend/.env — Space akan memakai SQLite sementara.")

    jwt_secret = (env_values.get("JWT_SECRET_KEY") or os.getenv("JWT_SECRET_KEY") or "").strip()
    if not jwt_secret or "replace-with" in jwt_secret or "dev-jwt-secret" in jwt_secret:
        jwt_secret = secrets.token_hex(32)
        print("[SECRET] JWT_SECRET_KEY baru (64-char hex) dibuat dan disimpan ke HF Space Secrets.")
    else:
        print("[SECRET] JWT_SECRET_KEY disinkronkan ke HF Space Secrets.")
    api.add_space_secret(repo_id=repo_id, key="JWT_SECRET_KEY", value=jwt_secret)

    allowed_origins = (
        env_values.get("ALLOWED_ORIGINS")
        or "http://localhost:5173,http://127.0.0.1:5173,https://ruangsantun.com,https://www.ruangsantun.com"
    ).strip()
    api.add_space_variable(repo_id=repo_id, key="ALLOWED_ORIGINS", value=allowed_origins)
    print(f"[VAR] ALLOWED_ORIGINS diset: {allowed_origins}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Deploy ASIK! Backend ke Hugging Face Docker Space.")
    parser.add_argument("--repo-id", default=DEFAULT_REPO_ID, help="Repo ID Space HF (default: satriaasli/asik-backend)")
    parser.add_argument("--skip-secrets", action="store_true", help="Lewati sinkronisasi Space Secrets")
    args = parser.parse_args()

    api = HfApi()
    user = api.whoami()["name"]
    print(f"[HF] Login aktif sebagai: {user}")

    api.create_repo(
        repo_id=args.repo_id,
        repo_type="space",
        space_sdk="docker",
        exist_ok=True,
        private=False,
    )
    print(f"[HF] Docker Space siap: https://huggingface.co/spaces/{args.repo_id}")

    if not args.skip_secrets:
        sync_space_secrets(api, args.repo_id)

    with tempfile.TemporaryDirectory(prefix="asik_hf_stage_") as tmp:
        stage_dir = Path(tmp)
        stage_clean_bundle(stage_dir)
        api.upload_folder(
            repo_id=args.repo_id,
            repo_type="space",
            folder_path=str(stage_dir),
            commit_message="deploy: ASIK! BahasaAsik FastAPI backend (Docker + Supabase + Pre-cached IndoBERTweet)",
            delete_patterns=["**"],
        )

    slug = args.repo_id.replace("/", "-").replace("_", "-").lower()
    print("\n[DONE] Upload selesai! Hugging Face sedang membangun Docker image.")
    print(f"  Space UI  : https://huggingface.co/spaces/{args.repo_id}")
    print(f"  Live API  : https://{slug}.hf.space")
    print(f"  Health    : https://{slug}.hf.space/health")
    print(f"  Swagger   : https://{slug}.hf.space/docs")


if __name__ == "__main__":
    main()
