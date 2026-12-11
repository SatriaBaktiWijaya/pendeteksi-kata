from fastapi import Request
from sqlalchemy.orm import Session

from app.models import AuditLog


def extract_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()[:64]
    if request.client and request.client.host:
        return request.client.host[:64]
    return "unknown"


def record_audit_log(
    db: Session,
    *,
    user_id: int | None,
    action: str,
    target_id: str | int | None = None,
    request: Request | None = None,
) -> AuditLog:
    entry = AuditLog(
        user_id=user_id,
        action=action,
        target_id=str(target_id) if target_id is not None else None,
        ip_address=extract_client_ip(request) if request is not None else None,
    )
    db.add(entry)
    db.commit()
    return entry
