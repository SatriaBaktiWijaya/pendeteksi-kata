import csv
from datetime import datetime, timezone
import io
import json
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.limiter import limiter
from app.models import AutoLabelRule, LabelFeedback, User
from app.schemas import (
    AutoLabelRuleCreateRequest,
    AutoLabelRuleOut,
    AutoLabelRulePatchRequest,
    LabelFeedbackCreateRequest,
    LabelFeedbackOut,
    LabelFeedbackReviewRequest,
)
from app.security import get_optional_user, require_roles
from app.services.analyzer import invalidate_analyzer_cache, normalize_for_exact_rule
from app.services.audit import record_audit_log
from app.taxonomy import get_category_by_code

router = APIRouter(tags=["Feedback & Auto-Labeling"])


def _safe_csv_cell(value: object) -> str:
    """OWASP Anti-CSV Injection sanitization."""
    text = "" if value is None else str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def _clean_rule_pattern(rule_type: str, raw_pattern: str) -> str:
    if rule_type == "exact":
        return normalize_for_exact_rule(raw_pattern)
    # Normalize each clause around `+` and `|`
    clauses = []
    for clause in raw_pattern.split("+"):
        alts = [" ".join(a.strip().lower().split()) for a in clause.split("|") if a.strip()]
        if alts:
            clauses.append("|".join(alts))
    return " + ".join(clauses)


def _validate_phrase_combo(pattern: str) -> None:
    """Cegah aturan satu kata tunggal generik yang berisiko memicu false positive."""
    clauses = [c.strip() for c in pattern.split("+") if c.strip()]
    if not clauses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pola frasa tidak boleh kosong.",
        )
    if len(clauses) == 1:
        first_alts = [a.strip() for a in clauses[0].split("|") if a.strip()]
        # Jika hanya 1 klausa tanpa `+`, tiap alternatif minimal 2 kata agar aman dari false positive kata tunggal
        if any(len(alt.split()) < 2 for alt in first_alts):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Aturan pola frasa wajib berisi minimal 2 kata (mis. 'gak punya otak') "
                    "atau kombinasi dua bagian dengan tanda '+' (mis. 'keren banget + baru datang') "
                    "agar tidak salah melabeli kata tunggal."
                ),
            )


def _upsert_auto_label_rule(
    db: Session,
    *,
    rule_type: str,
    raw_pattern: str,
    category_code: int,
    note: str | None,
    source: str,
    created_by: str | None,
    is_active: bool = True,
) -> AutoLabelRule:
    cleaned = _clean_rule_pattern(rule_type, raw_pattern)
    if len(cleaned) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pola aturan minimal 2 karakter.",
        )
    if rule_type == "phrase_combo":
        _validate_phrase_combo(cleaned)

    cat = get_category_by_code(category_code)
    existing = (
        db.query(AutoLabelRule)
        .filter(AutoLabelRule.rule_type == rule_type, AutoLabelRule.pattern == cleaned)
        .first()
    )
    if existing is not None:
        existing.category_code = cat.code
        existing.main_category = cat.main_category
        existing.category_name = cat.category_name
        if note:
            existing.note = note.strip()
        existing.is_active = is_active
        db.flush()
        return existing

    new_rule = AutoLabelRule(
        rule_type=rule_type,
        pattern=cleaned,
        category_code=cat.code,
        main_category=cat.main_category,
        category_name=cat.category_name,
        note=note.strip() if note else None,
        source=source,
        is_active=is_active,
        hit_count=0,
        created_by=created_by,
    )
    db.add(new_rule)
    db.flush()
    return new_rule


# ========================
# USER CORRECTION FEEDBACK
# ========================
@router.post(
    "/api/feedback",
    response_model=LabelFeedbackOut,
    status_code=status.HTTP_201_CREATED,
    summary="Kirim koreksi label prediksi model (Publik Live Demo & Peneliti Dashboard)",
)
@limiter.limit("15/minute")
def submit_label_feedback(
    request: Request,
    payload: LabelFeedbackCreateRequest,
    current_user: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
) -> LabelFeedback:
    original_text = payload.original_text.strip()
    if len(original_text) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Teks koreksi minimal 2 karakter.",
        )

    model_cat = get_category_by_code(payload.model_category_code)
    user_cat = get_category_by_code(payload.user_category_code)

    is_privileged = current_user is not None and current_user.role in ("admin", "researcher")
    should_auto_approve = bool(payload.auto_approve and is_privileged)

    submitter = (
        current_user.full_name
        if current_user is not None
        else (payload.submitted_by.strip() if payload.submitted_by else "Pengunjung Publik")
    )

    record = LabelFeedback(
        original_text=original_text,
        normalized_text=normalize_for_exact_rule(original_text),
        model_category_code=model_cat.code,
        model_category_name=model_cat.category_name,
        model_confidence=payload.model_confidence,
        model_engine=payload.model_engine.strip() or "IndoBERTweet",
        user_category_code=user_cat.code,
        user_category_name=user_cat.category_name,
        user_note=payload.user_note.strip() if payload.user_note else None,
        suggested_pattern=payload.suggested_pattern.strip() if payload.suggested_pattern else None,
        source_page=payload.source_page,
        submitted_by=submitter,
        status="approved" if should_auto_approve else "pending",
        final_category_code=user_cat.code if should_auto_approve else None,
        final_category_name=user_cat.category_name if should_auto_approve else None,
        reviewed_by=current_user.full_name if should_auto_approve and current_user else None,
        reviewed_at=datetime.now(timezone.utc) if should_auto_approve else None,
    )
    db.add(record)
    db.flush()

    if should_auto_approve and current_user is not None:
        target_pattern = (
            payload.suggested_pattern.strip()
            if payload.rule_type == "phrase_combo" and payload.suggested_pattern
            else original_text
        )
        effective_rule_type = (
            "phrase_combo"
            if payload.rule_type == "phrase_combo" and payload.suggested_pattern
            else "exact"
        )
        _upsert_auto_label_rule(
            db,
            rule_type=effective_rule_type,
            raw_pattern=target_pattern,
            category_code=user_cat.code,
            note=payload.user_note or f"Auto-approved dari koreksi {current_user.full_name}",
            source="user_feedback",
            created_by=current_user.full_name,
        )
        record_audit_log(
            db,
            action="feedback_auto_approved",
            user_id=current_user.id,
            target_id=str(record.id),
            request=request,
        )

    db.commit()
    if should_auto_approve:
        invalidate_analyzer_cache()
    db.refresh(record)
    return record


@router.get(
    "/api/feedback",
    response_model=list[LabelFeedbackOut],
    summary="Daftar antrean koreksi user untuk direview di Dashboard",
)
def list_label_feedback(
    status_filter: Literal["all", "pending", "approved", "rejected"] = Query(
        default="all", alias="status"
    ),
    category_code: int | None = Query(default=None, ge=1, le=11),
    search: str | None = Query(default=None, max_length=120),
    limit: int = Query(default=200, ge=1, le=500),
    _: User = Depends(require_roles("admin", "researcher", "guest")),
    db: Session = Depends(get_db),
) -> list[LabelFeedback]:
    query = db.query(LabelFeedback)
    if status_filter != "all":
        query = query.filter(LabelFeedback.status == status_filter)
    if category_code is not None:
        query = query.filter(LabelFeedback.user_category_code == category_code)
    if search and search.strip():
        like = f"%{search.strip().lower()}%"
        query = query.filter(LabelFeedback.normalized_text.like(like))
    return query.order_by(LabelFeedback.created_at.desc(), LabelFeedback.id.desc()).limit(limit).all()


@router.patch(
    "/api/feedback/{feedback_id}/review",
    response_model=LabelFeedbackOut,
    summary="Review koreksi user (Approve + promosikan ke Auto-Label, atau Reject)",
)
def review_label_feedback(
    feedback_id: int,
    payload: LabelFeedbackReviewRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> LabelFeedback:
    record = db.query(LabelFeedback).filter(LabelFeedback.id == feedback_id).first()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Feedback dengan ID {feedback_id} tidak ditemukan.",
        )

    record.status = payload.status
    record.reviewed_by = current_user.full_name
    record.reviewed_at = datetime.now(timezone.utc)

    if payload.status == "approved":
        final_code = payload.final_category_code or record.user_category_code
        final_cat = get_category_by_code(final_code)
        record.final_category_code = final_cat.code
        record.final_category_name = final_cat.category_name

        if payload.promote_to_auto_label:
            raw_pattern = (
                payload.custom_pattern.strip()
                if payload.custom_pattern and payload.custom_pattern.strip()
                else (
                    record.suggested_pattern
                    if payload.rule_type == "phrase_combo" and record.suggested_pattern
                    else record.original_text
                )
            )
            effective_rule_type = (
                "phrase_combo"
                if payload.rule_type == "phrase_combo" and raw_pattern != record.original_text
                else payload.rule_type
            )
            _upsert_auto_label_rule(
                db,
                rule_type=effective_rule_type,
                raw_pattern=raw_pattern,
                category_code=final_cat.code,
                note=payload.rule_note or record.user_note or f"Disetujui dari koreksi #{record.id}",
                source="user_feedback",
                created_by=current_user.full_name,
            )
    else:
        record.final_category_code = None
        record.final_category_name = None

    record_audit_log(
        db,
        action=f"feedback_{payload.status}",
        user_id=current_user.id,
        target_id=str(record.id),
        request=request,
    )
    db.commit()
    invalidate_analyzer_cache()
    db.refresh(record)
    return record


@router.get(
    "/api/feedback/export",
    summary="Ekstrak data koreksi user ke format CSV (Colab/SPSS) atau JSONL (Hugging Face)",
)
def export_label_feedback(
    export_format: Literal["csv", "jsonl"] = Query(default="csv", alias="format"),
    status_filter: Literal["approved", "all", "pending"] = Query(default="approved", alias="status"),
    _: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> Response:
    query = db.query(LabelFeedback)
    if status_filter != "all":
        query = query.filter(LabelFeedback.status == status_filter)
    rows = query.order_by(LabelFeedback.created_at.desc(), LabelFeedback.id.desc()).all()

    timestamp_tag = datetime.now(timezone.utc).strftime("%Y%m%d")

    if export_format == "jsonl":
        lines = []
        for row in rows:
            effective_code = row.final_category_code or row.user_category_code
            effective_cat = get_category_by_code(effective_code)
            lines.append(
                json.dumps(
                    {
                        "id": row.id,
                        "text": row.original_text,
                        "label_code": effective_cat.code,
                        "label_id": effective_cat.code - 1,  # 0-indexed untuk Trainer Hugging Face
                        "label_name": effective_cat.category_name,
                        "main_category": effective_cat.main_category,
                        "model_predicted_code": row.model_category_code,
                        "model_confidence": row.model_confidence,
                        "is_model_wrong": row.model_category_code != effective_cat.code,
                        "status": row.status,
                        "user_note": row.user_note,
                        "source_page": row.source_page,
                    },
                    ensure_ascii=False,
                )
            )
        content = "\n".join(lines) + ("\n" if lines else "")
        return Response(
            content=content.encode("utf-8"),
            media_type="application/x-ndjson; charset=utf-8",
            headers={
                "Content-Disposition": (
                    f'attachment; filename="asik_feedback_{status_filter}_{timestamp_tag}.jsonl"'
                )
            },
        )

    # CSV (UTF-8 with BOM agar rapi dibuka di Microsoft Excel & SPSS)
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        [
            "id",
            "text",
            "model_category_code",
            "model_category_name",
            "model_confidence",
            "user_category_code",
            "user_category_name",
            "final_category_code",
            "final_category_name",
            "label_id_0_based",
            "is_model_wrong",
            "status",
            "user_note",
            "suggested_pattern",
            "source_page",
            "submitted_by",
            "reviewed_by",
            "created_at",
        ]
    )
    for row in rows:
        effective_code = row.final_category_code or row.user_category_code
        effective_name = row.final_category_name or row.user_category_name
        writer.writerow(
            [
                row.id,
                _safe_csv_cell(row.original_text),
                row.model_category_code,
                row.model_category_name,
                row.model_confidence,
                row.user_category_code,
                row.user_category_name,
                effective_code,
                effective_name,
                effective_code - 1,
                int(row.model_category_code != effective_code),
                row.status,
                _safe_csv_cell(row.user_note or ""),
                _safe_csv_cell(row.suggested_pattern or ""),
                row.source_page,
                _safe_csv_cell(row.submitted_by or ""),
                _safe_csv_cell(row.reviewed_by or ""),
                row.created_at.isoformat() if row.created_at else "",
            ]
        )

    return Response(
        content=("\ufeff" + buffer.getvalue()).encode("utf-8"),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": (
                f'attachment; filename="asik_feedback_{status_filter}_{timestamp_tag}.csv"'
            )
        },
    )


# ========================
# AUTO-LABEL RULES CRUD
# ========================
@router.get(
    "/api/auto-label-rules",
    response_model=list[AutoLabelRuleOut],
    summary="Daftar aturan Auto-Label 2-Lapis (Exact & Phrase Combo)",
)
def list_auto_label_rules(
    category_code: int | None = Query(default=None, ge=1, le=11),
    active_only: bool = Query(default=False),
    _: User = Depends(require_roles("admin", "researcher", "guest")),
    db: Session = Depends(get_db),
) -> list[AutoLabelRule]:
    query = db.query(AutoLabelRule)
    if category_code is not None:
        query = query.filter(AutoLabelRule.category_code == category_code)
    if active_only:
        query = query.filter(AutoLabelRule.is_active.is_(True))
    return (
        query.order_by(
            AutoLabelRule.is_active.desc(),
            AutoLabelRule.hit_count.desc(),
            AutoLabelRule.id.desc(),
        )
        .limit(500)
        .all()
    )


@router.post(
    "/api/auto-label-rules",
    response_model=AutoLabelRuleOut,
    status_code=status.HTTP_201_CREATED,
    summary="Tambah pelabelan / aturan Auto-Label manual (Sarkasme & kategori 1–11)",
)
def create_auto_label_rule(
    payload: AutoLabelRuleCreateRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> AutoLabelRule:
    rule = _upsert_auto_label_rule(
        db,
        rule_type=payload.rule_type,
        raw_pattern=payload.pattern,
        category_code=payload.category_code,
        note=payload.note,
        source="manual",
        created_by=current_user.full_name,
        is_active=payload.is_active,
    )
    record_audit_log(
        db,
        action="auto_label_rule_create",
        user_id=current_user.id,
        target_id=str(rule.id),
        request=request,
    )
    db.commit()
    invalidate_analyzer_cache()
    db.refresh(rule)
    return rule


@router.patch(
    "/api/auto-label-rules/{rule_id}",
    response_model=AutoLabelRuleOut,
    summary="Ubah atau aktif/nonaktifkan aturan Auto-Label",
)
def update_auto_label_rule(
    rule_id: int,
    payload: AutoLabelRulePatchRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> AutoLabelRule:
    rule = db.query(AutoLabelRule).filter(AutoLabelRule.id == rule_id).first()
    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Aturan auto-label ID {rule_id} tidak ditemukan.",
        )

    next_type = payload.rule_type or rule.rule_type
    if payload.pattern is not None:
        cleaned = _clean_rule_pattern(next_type, payload.pattern)
        if next_type == "phrase_combo":
            _validate_phrase_combo(cleaned)
        rule.pattern = cleaned
    rule.rule_type = next_type

    if payload.category_code is not None:
        cat = get_category_by_code(payload.category_code)
        rule.category_code = cat.code
        rule.main_category = cat.main_category
        rule.category_name = cat.category_name

    if payload.note is not None:
        rule.note = payload.note.strip() or None
    if payload.is_active is not None:
        rule.is_active = payload.is_active

    record_audit_log(
        db,
        action="auto_label_rule_update",
        user_id=current_user.id,
        target_id=str(rule.id),
        request=request,
    )
    db.commit()
    invalidate_analyzer_cache()
    db.refresh(rule)
    return rule


@router.delete(
    "/api/auto-label-rules/{rule_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Hapus aturan Auto-Label",
)
def delete_auto_label_rule(
    rule_id: int,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> Response:
    rule = db.query(AutoLabelRule).filter(AutoLabelRule.id == rule_id).first()
    if rule is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Aturan auto-label ID {rule_id} tidak ditemukan.",
        )
    db.delete(rule)
    record_audit_log(
        db,
        action="auto_label_rule_delete",
        user_id=current_user.id,
        target_id=str(rule_id),
        request=request,
    )
    db.commit()
    invalidate_analyzer_cache()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
