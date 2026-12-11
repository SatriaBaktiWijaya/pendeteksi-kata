from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuditLog, User
from app.schemas import AuditLogOut, AuthResponse, LoginRequest, UserOut
from app.security import (
    clear_auth_cookie,
    create_access_token,
    get_current_user,
    require_roles,
    set_auth_cookie,
    verify_password,
)
from app.services.audit import record_audit_log

router = APIRouter()


@router.post(
    "/api/auth/login",
    response_model=AuthResponse,
    summary="Login peneliti/admin (JWT + HttpOnly, Secure, SameSite=Strict Cookie)",
    tags=["Authentication"],
)
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    normalized_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == normalized_email).first()

    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email atau kata sandi salah.",
        )

    token = create_access_token(user)
    set_auth_cookie(response, token)
    record_audit_log(
        db,
        user_id=user.id,
        action="LOGIN",
        target_id=user.email,
        request=request,
    )

    return AuthResponse(
        access_token=token,
        token_type="bearer",
        user=UserOut.model_validate(user),
    )


@router.post(
    "/api/auth/guest",
    response_model=AuthResponse,
    summary="Masuk Mode Demo / Tamu (Read-Only)",
    tags=["Authentication"],
)
def login_as_guest(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> AuthResponse:
    guest = db.query(User).filter(User.role == "guest").first()
    if guest is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Akun Mode Demo / Tamu belum tersedia.",
        )

    token = create_access_token(guest)
    set_auth_cookie(response, token)
    record_audit_log(
        db,
        user_id=guest.id,
        action="LOGIN",
        target_id="guest-demo",
        request=request,
    )

    return AuthResponse(
        access_token=token,
        token_type="bearer",
        user=UserOut.model_validate(guest),
    )


@router.post(
    "/api/auth/logout",
    summary="Logout dan hapus cookie sesi",
    tags=["Authentication"],
)
def logout(response: Response) -> dict[str, str]:
    clear_auth_cookie(response)
    return {"status": "logged_out"}


@router.get(
    "/api/auth/me",
    response_model=UserOut,
    summary="Profil pengguna yang sedang login",
    tags=["Authentication"],
)
def read_me(current_user: User = Depends(get_current_user)) -> UserOut:
    return UserOut.model_validate(current_user)


@router.get(
    "/api/admin/audit-logs",
    response_model=list[AuditLogOut],
    summary="[Admin] Riwayat Audit Log sistem",
    tags=["Admin Security"],
)
def list_audit_logs(
    limit: int = Query(default=100, ge=1, le=500),
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> list[AuditLog]:
    return (
        db.query(AuditLog)
        .order_by(AuditLog.timestamp.desc(), AuditLog.id.desc())
        .limit(limit)
        .all()
    )
