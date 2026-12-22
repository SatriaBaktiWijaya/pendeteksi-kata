from dataclasses import dataclass, field
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _parse_allowed_origins() -> list[str]:
    raw = os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://172.197.160.49,http://172.197.160.49:5173",
    )
    origins = [origin.strip() for origin in raw.split(",") if origin.strip() and origin.strip() != "*"]
    return origins or ["http://localhost:5173", "http://172.197.160.49"]


def _parse_bool(name: str, default: bool) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _parse_cookie_samesite() -> str:
    raw = os.getenv("COOKIE_SAMESITE", "lax").strip().lower()
    return raw if raw in {"lax", "strict", "none"} else "lax"


def _parse_origin_regex() -> str:
    return os.getenv(
        "ALLOWED_ORIGIN_REGEX",
        r"https://.*\.(trycloudflare\.com|vercel\.app|hf\.space)|https://(www\.)?ruangsantun\.com",
    ).strip()


@dataclass(frozen=True)
class Settings:
    gemini_api_key: str = field(default_factory=lambda: os.getenv("GEMINI_API_KEY", "").strip())
    gemini_model: str = field(
        default_factory=lambda: os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    )
    database_url: str = field(
        default_factory=lambda: os.getenv(
            "DATABASE_URL",
            f"sqlite:///{BASE_DIR / 'pragmalens.db'}",
        ).strip()
    )
    cors_origins: list[str] = field(default_factory=_parse_allowed_origins)
    cors_origin_regex: str = field(default_factory=_parse_origin_regex)
    jwt_secret_key: str = field(
        default_factory=lambda: os.getenv(
            "JWT_SECRET_KEY",
            "pragmalens-telkom-university-dev-jwt-secret-change-in-prod",
        ).strip()
    )
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = field(
        default_factory=lambda: int(os.getenv("JWT_EXPIRE_MINUTES", "480"))
    )
    cookie_name: str = "pragmalens_access_token"
    cookie_secure: bool = field(default_factory=lambda: _parse_bool("COOKIE_SECURE", True))
    cookie_samesite: str = field(default_factory=_parse_cookie_samesite)
    preload_ml_on_startup: bool = field(
        default_factory=lambda: _parse_bool("PRELOAD_ML_ON_STARTUP", False)
    )
    allow_hf_iframe: bool = field(
        default_factory=lambda: _parse_bool("ALLOW_HF_IFRAME", False)
    )
    max_upload_bytes: int = 5 * 1024 * 1024  # 5 MB


def get_settings() -> Settings:
    return Settings()
