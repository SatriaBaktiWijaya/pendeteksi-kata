from collections.abc import Callable
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException, Request, Response, status
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

DEFAULT_USERS = [
    ("admin@telkomuniversity.ac.id", "AdminTelkom2026!", "Admin Riset Ilkom Tel-U", "admin"),
    ("peneliti@telkomuniversity.ac.id", "PenelitiTelkom2026!", "Peneliti Ilkom Tel-U", "researcher"),
    ("tamu@telkomuniversity.ac.id", "TamuTelkom2026!", "Mode Demo / Tamu", "guest"),
]


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(user: User) -> str:
    settings = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role,
        "exp": expire,
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def set_auth_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    samesite = settings.cookie_samesite
    secure = True if samesite == "none" else settings.cookie_secure
    response.set_cookie(
        key=settings.cookie_name,
        value=token,
        httponly=True,
        secure=secure,
        samesite=samesite,
        max_age=settings.jwt_expire_minutes * 60,
        path="/",
    )


def clear_auth_cookie(response: Response) -> None:
    settings = get_settings()
    samesite = settings.cookie_samesite
    secure = True if samesite == "none" else settings.cookie_secure
    response.delete_cookie(
        key=settings.cookie_name,
        httponly=True,
        secure=secure,
        samesite=samesite,
        path="/",
    )


def _extract_token(request: Request) -> str | None:
    settings = get_settings()
    cookie_token = request.cookies.get(settings.cookie_name)
    if cookie_token:
        return cookie_token

    auth_header = request.headers.get("authorization", "")
    if auth_header.lower().startswith("bearer "):
        return auth_header[7:].strip() or None

    return None


def get_current_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User:
    token = _extract_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Autentikasi diperlukan. Silakan login terlebih dahulu.",
        )

    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        user_id_raw = payload.get("sub")
        if user_id_raw is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token autentikasi tidak valid.",
            )
        user_id = int(user_id_raw)
    except (JWTError, ValueError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesi tidak valid atau telah kedaluwarsa. Silakan login ulang.",
        ) from exc

    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Akun pengguna tidak ditemukan.",
        )
    return user


def get_optional_user(
    request: Request,
    db: Session = Depends(get_db),
) -> User | None:
    """Mengembalikan User jika sesi JWT valid, atau None untuk pengunjung publik."""
    token = _extract_token(request)
    if not token:
        return None
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        user_id_raw = payload.get("sub")
        if user_id_raw is None:
            return None
        user_id = int(user_id_raw)
    except (JWTError, ValueError):
        return None
    return db.query(User).filter(User.id == user_id).first()


def require_roles(*allowed_roles: str) -> Callable[..., User]:
    def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Akses ditolak. Role '{current_user.role}' tidak memiliki izin "
                    f"untuk mengakses fitur ini (diperlukan: {', '.join(allowed_roles)})."
                ),
            )
        return current_user

    return dependency


def ensure_default_users(db: Session) -> None:
    created_any = False
    for email, plain_password, full_name, role in DEFAULT_USERS:
        existing = db.query(User).filter(User.email == email).first()
        if existing is None:
            db.add(
                User(
                    email=email,
                    hashed_password=hash_password(plain_password),
                    full_name=full_name,
                    role=role,
                )
            )
            created_any = True
    if created_any:
        db.commit()
