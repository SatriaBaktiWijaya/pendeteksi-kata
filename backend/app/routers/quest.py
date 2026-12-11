import random
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.limiter import limiter
from app.models import QuestQuestion, QuestResponse, User
from app.schemas import (
    QuestCategoryQuickCount,
    QuestCategoryType,
    QuestComparisonItem,
    QuestModerationRequest,
    QuestProposeRequest,
    QuestQuestionOut,
    QuestQuestionStat,
    QuestQuickCountResponse,
    QuestStartResponse,
    QuestSubmitRequest,
    QuestSubmitResponse,
)
from app.security import require_roles
from app.services.audit import record_audit_log

router = APIRouter()


@router.get(
    "/api/quest/start",
    response_model=QuestStartResponse,
    summary="Mulai sesi Paralinguistic Quest (5 soal acak approved)",
    tags=["Paralinguistic Quest"],
)
def start_quest(
    category: QuestCategoryType = Query(..., description="Kategori soal: 'emoji' atau 'capslock'."),
    db: Session = Depends(get_db),
) -> QuestStartResponse:
    approved_questions = (
        db.query(QuestQuestion)
        .filter(
            QuestQuestion.category == category,
            QuestQuestion.status == "approved",
        )
        .all()
    )

    if not approved_questions:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                f"Belum ada soal berstatus 'approved' untuk kategori '{category}'. "
                "Jalankan `python seed_quest.py` terlebih dahulu."
            ),
        )

    sample_size = min(5, len(approved_questions))
    selected = random.sample(approved_questions, sample_size)

    return QuestStartResponse(
        session_id=str(uuid4()),
        category=category,
        questions=[QuestQuestionOut.model_validate(q) for q in selected],
    )


@router.post(
    "/api/quest/submit",
    response_model=QuestSubmitResponse,
    summary="Simpan jawaban pemain dan tampilkan perbandingan kecenderungan partisipan",
    tags=["Paralinguistic Quest"],
)
@limiter.limit("30/minute")
def submit_quest(
    request: Request,
    payload: QuestSubmitRequest,
    db: Session = Depends(get_db),
) -> QuestSubmitResponse:
    _ = request
    session_id = (payload.session_id or "").strip() or str(uuid4())

    question_ids = [ans.question_id for ans in payload.answers]
    questions = (
        db.query(QuestQuestion)
        .filter(QuestQuestion.id.in_(question_ids))
        .all()
    )
    questions_by_id = {q.id: q for q in questions}

    missing_ids = [qid for qid in question_ids if qid not in questions_by_id]
    if missing_ids:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Soal dengan ID {missing_ids} tidak ditemukan.",
        )

    for ans in payload.answers:
        db.add(
            QuestResponse(
                question_id=ans.question_id,
                session_id=session_id,
                user_choice=ans.user_choice,
            )
        )
    db.commit()

    comparisons: list[QuestComparisonItem] = []
    aligned_count = 0

    for ans in payload.answers:
        question = questions_by_id[ans.question_id]
        all_responses = (
            db.query(QuestResponse)
            .filter(QuestResponse.question_id == ans.question_id)
            .all()
        )
        total_resp = len(all_responses)
        sopan_count = sum(1 for r in all_responses if r.user_choice == "Sopan")
        tidak_sopan_count = total_resp - sopan_count

        sopan_pct = round((sopan_count / total_resp) * 100, 1) if total_resp else 0.0
        tidak_sopan_pct = round((tidak_sopan_count / total_resp) * 100, 1) if total_resp else 0.0

        if sopan_count > tidak_sopan_count:
            majority = "Sopan"
        elif tidak_sopan_count > sopan_count:
            majority = "Tidak Sopan"
        else:
            majority = "Seimbang"

        is_aligned = majority == "Seimbang" or ans.user_choice == majority
        if is_aligned:
            aligned_count += 1

        comparisons.append(
            QuestComparisonItem(
                question_id=question.id,
                category=question.category,
                question_text=question.question_text,
                user_choice=ans.user_choice,
                total_responses=total_resp,
                sopan_count=sopan_count,
                tidak_sopan_count=tidak_sopan_count,
                sopan_percent=sopan_pct,
                tidak_sopan_percent=tidak_sopan_pct,
                majority_choice=majority,
                aligned_with_majority=is_aligned,
            )
        )

    total_answered = len(comparisons)
    alignment_rate = round((aligned_count / total_answered) * 100, 1) if total_answered else 0.0
    summary_text = (
        f"Persepsi kesantunan Anda selaras dengan mayoritas partisipan pada "
        f"{aligned_count} dari {total_answered} soal ({alignment_rate}%)."
    )

    return QuestSubmitResponse(
        session_id=session_id,
        total_answered=total_answered,
        alignment_rate_percent=alignment_rate,
        summary_text=summary_text,
        comparisons=comparisons,
    )


@router.post(
    "/api/quest/propose",
    response_model=QuestQuestionOut,
    status_code=status.HTTP_201_CREATED,
    summary="Usulkan soal Paralinguistic Quest baru (status pending)",
    tags=["Paralinguistic Quest"],
)
def propose_quest_question(
    payload: QuestProposeRequest,
    db: Session = Depends(get_db),
) -> QuestQuestion:
    question = QuestQuestion(
        category=payload.category,
        question_text=payload.question_text.strip(),
        status="pending",
        submitted_by=payload.submitted_by.strip() if payload.submitted_by else None,
    )
    db.add(question)
    db.commit()
    db.refresh(question)
    return question


@router.get(
    "/api/admin/quest/quick-count",
    response_model=QuestQuickCountResponse,
    summary="[Admin] Statistik real-time Quick Count Paralinguistic Quest",
    tags=["Admin Quest"],
)
def get_quest_quick_count(
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> QuestQuickCountResponse:
    total_participants = (
        db.query(func.count(func.distinct(QuestResponse.session_id))).scalar() or 0
    )
    total_responses = db.query(func.count(QuestResponse.id)).scalar() or 0

    questions = db.query(QuestQuestion).order_by(QuestQuestion.category, QuestQuestion.id).all()
    all_responses = db.query(QuestResponse).all()

    responses_by_q: dict[int, list[QuestResponse]] = {}
    for resp in all_responses:
        responses_by_q.setdefault(resp.question_id, []).append(resp)

    category_totals: dict[str, dict[str, int]] = {
        "emoji": {"total": 0, "sopan": 0, "tidak_sopan": 0},
        "capslock": {"total": 0, "sopan": 0, "tidak_sopan": 0},
    }

    by_question: list[QuestQuestionStat] = []
    for q in questions:
        q_resps = responses_by_q.get(q.id, [])
        q_total = len(q_resps)
        q_sopan = sum(1 for r in q_resps if r.user_choice == "Sopan")
        q_tidak = q_total - q_sopan

        if q.category in category_totals:
            category_totals[q.category]["total"] += q_total
            category_totals[q.category]["sopan"] += q_sopan
            category_totals[q.category]["tidak_sopan"] += q_tidak

        by_question.append(
            QuestQuestionStat(
                question_id=q.id,
                category=q.category,
                question_text=q.question_text,
                total_responses=q_total,
                sopan_count=q_sopan,
                tidak_sopan_count=q_tidak,
                sopan_percent=round((q_sopan / q_total) * 100, 1) if q_total else 0.0,
                tidak_sopan_percent=round((q_tidak / q_total) * 100, 1) if q_total else 0.0,
            )
        )

    by_category: list[QuestCategoryQuickCount] = []
    for cat_name, stats in category_totals.items():
        cat_total = stats["total"]
        by_category.append(
            QuestCategoryQuickCount(
                category=cat_name,
                total_responses=cat_total,
                sopan_count=stats["sopan"],
                tidak_sopan_count=stats["tidak_sopan"],
                sopan_percent=round((stats["sopan"] / cat_total) * 100, 1) if cat_total else 0.0,
                tidak_sopan_percent=round((stats["tidak_sopan"] / cat_total) * 100, 1) if cat_total else 0.0,
            )
        )

    return QuestQuickCountResponse(
        total_participants=total_participants,
        total_responses=total_responses,
        by_category=by_category,
        by_question=by_question,
    )


@router.get(
    "/api/admin/quest/pending",
    response_model=list[QuestQuestionOut],
    summary="[Admin] Daftar soal Paralinguistic Quest berstatus pending",
    tags=["Admin Quest"],
)
def list_pending_quest_questions(
    _: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> list[QuestQuestion]:
    return (
        db.query(QuestQuestion)
        .filter(QuestQuestion.status == "pending")
        .order_by(QuestQuestion.created_at.desc())
        .all()
    )


@router.patch(
    "/api/admin/quest/{question_id}",
    response_model=QuestQuestionOut,
    summary="[Admin] Approve atau Reject soal usulan pemain",
    tags=["Admin Quest"],
)
def moderate_quest_question(
    question_id: int,
    payload: QuestModerationRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
) -> QuestQuestion:
    question = db.query(QuestQuestion).filter(QuestQuestion.id == question_id).first()
    if question is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Soal dengan ID {question_id} tidak ditemukan.",
        )

    question.status = payload.status
    db.commit()
    db.refresh(question)

    action_name = (
        "APPROVE_QUEST_QUESTION" if payload.status == "approved" else "REJECT_QUEST_QUESTION"
    )
    record_audit_log(
        db,
        user_id=current_user.id,
        action=action_name,
        target_id=question.id,
        request=request,
    )

    return question
