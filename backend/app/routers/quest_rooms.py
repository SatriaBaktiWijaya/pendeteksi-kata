from datetime import datetime, timezone
import random
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.limiter import limiter
from app.models import QuestQuestion, QuestResponse, QuestRoom, QuestRoomParticipant, User
from app.schemas import (
    QuestComparisonItem,
    QuestQuestionOut,
    QuestRoomAnswerRequest,
    QuestRoomAnswerResponse,
    QuestRoomCreateRequest,
    QuestRoomDetailOut,
    QuestRoomJoinRequest,
    QuestRoomJoinResponse,
    QuestRoomParticipantOut,
    QuestRoomSummaryOut,
)
from app.security import require_roles
from app.services.audit import record_audit_log

router = APIRouter(prefix="/api/quest/rooms", tags=["Live Classroom Quest"])


def _generate_unique_pin(db: Session) -> str:
    for _ in range(40):
        pin = str(random.randint(100000, 999999))
        exists = db.query(QuestRoom.id).filter(QuestRoom.pin == pin).first()
        if not exists:
            return pin
    raise HTTPException(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        detail="Gagal membuat PIN ruangan unik. Silakan coba lagi.",
    )


def _normalize_pin(raw_pin: str) -> str:
    return "".join(ch for ch in (raw_pin or "").strip() if ch.isalnum()).upper()


def _serialize_participant(
    participant: QuestRoomParticipant,
    rank: int | None = None,
) -> QuestRoomParticipantOut:
    return QuestRoomParticipantOut(
        id=participant.id,
        display_name=participant.display_name,
        character_id=participant.character_id or "sapa",
        cosmetics=participant.cosmetics_json if isinstance(participant.cosmetics_json, dict) else {},
        current_question_index=participant.current_question_index,
        answered_count=participant.answered_count,
        aligned_count=participant.aligned_count,
        score=participant.score,
        status=participant.status,
        rank=rank,
        joined_at=participant.joined_at,
        finished_at=participant.finished_at,
    )


def _build_room_detail(room: QuestRoom, db: Session, include_questions: bool = True) -> QuestRoomDetailOut:
    participants_raw = list(room.participants)
    show_leaderboard = len(participants_raw) > 1

    if room.status == "waiting":
        participants_sorted = sorted(participants_raw, key=lambda p: p.joined_at)
        serialized = [_serialize_participant(p, rank=None) for p in participants_sorted]
    else:
        max_dt = datetime.max.replace(tzinfo=timezone.utc)
        participants_sorted = sorted(
            participants_raw,
            key=lambda p: (
                -p.score,
                -p.aligned_count,
                -p.answered_count,
                p.finished_at or max_dt,
                p.joined_at,
            ),
        )
        serialized = [
            _serialize_participant(p, rank=(idx + 1 if show_leaderboard else None))
            for idx, p in enumerate(participants_sorted)
        ]

    ordered_questions: list[QuestQuestionOut] = []
    if include_questions and room.question_ids:
        q_rows = (
            db.query(QuestQuestion)
            .filter(QuestQuestion.id.in_(room.question_ids))
            .all()
        )
        q_map = {q.id: q for q in q_rows}
        for qid in room.question_ids:
            if qid in q_map:
                ordered_questions.append(QuestQuestionOut.model_validate(q_map[qid]))

    return QuestRoomDetailOut(
        id=room.id,
        pin=room.pin,
        title=room.title,
        category=room.category,
        question_count=room.question_count,
        status=room.status,
        host_name=room.host_name,
        started_at=room.started_at,
        finished_at=room.finished_at,
        created_at=room.created_at,
        participant_count=len(participants_raw),
        show_leaderboard=show_leaderboard,
        participants=serialized,
        questions=ordered_questions,
    )


@router.post(
    "",
    response_model=QuestRoomDetailOut,
    status_code=status.HTTP_201_CREATED,
    summary="Guru membuat ruang game baru dan mendapatkan PIN 6 digit",
)
@limiter.limit("30/minute")
def create_quest_room(
    request: Request,
    payload: QuestRoomCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
) -> QuestRoomDetailOut:
    query = db.query(QuestQuestion).filter(QuestQuestion.status == "approved")
    if payload.category in ("emoji", "capslock"):
        query = query.filter(QuestQuestion.category == payload.category)

    approved_questions = query.all()
    if not approved_questions:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=(
                "Belum ada soal berstatus 'approved' di database. "
                "Jalankan `python seed_quest.py` atau setujui soal di Moderasi Quest."
            ),
        )

    sample_size = min(payload.question_count, len(approved_questions))
    selected = random.sample(approved_questions, sample_size)
    pin = _generate_unique_pin(db)

    room = QuestRoom(
        pin=pin,
        title=payload.title.strip(),
        category=payload.category,
        question_count=len(selected),
        status="waiting",
        host_user_id=current_user.id,
        host_name=current_user.full_name or "Guru",
        question_ids=[q.id for q in selected],
    )
    db.add(room)
    db.commit()
    db.refresh(room)

    record_audit_log(
        db=db,
        user_id=current_user.id,
        action="QUEST_ROOM_CREATE",
        target_id=f"pin:{room.pin}",
        request=request,
    )
    return _build_room_detail(room, db, include_questions=True)


@router.get(
    "",
    response_model=list[QuestRoomSummaryOut],
    summary="Daftar ruang game yang dibuat Guru / Peneliti",
)
def list_quest_rooms(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
) -> list[QuestRoomSummaryOut]:
    query = db.query(QuestRoom)
    if current_user.role != "admin":
        query = query.filter(QuestRoom.host_user_id == current_user.id)
    rooms = query.order_by(QuestRoom.created_at.desc()).limit(25).all()

    return [
        QuestRoomSummaryOut(
            id=r.id,
            pin=r.pin,
            title=r.title,
            category=r.category,
            question_count=r.question_count,
            status=r.status,
            host_name=r.host_name,
            participant_count=len(r.participants),
            finished_count=sum(1 for p in r.participants if p.status == "finished"),
            started_at=r.started_at,
            finished_at=r.finished_at,
            created_at=r.created_at,
        )
        for r in rooms
    ]


@router.get(
    "/{pin}",
    response_model=QuestRoomDetailOut,
    summary="Ambil status ruang game (Lobby, Live Monitoring, dan Rekap)",
)
def get_quest_room(
    pin: str,
    db: Session = Depends(get_db),
) -> QuestRoomDetailOut:
    clean_pin = _normalize_pin(pin)
    room = db.query(QuestRoom).filter(QuestRoom.pin == clean_pin).first()
    if not room:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"PIN game '{clean_pin}' tidak ditemukan. Cek kembali kode dari Guru ya!",
        )
    include_questions = room.status != "waiting"
    return _build_room_detail(room, db, include_questions=include_questions)


@router.post(
    "/{pin}/join",
    response_model=QuestRoomJoinResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Peserta didik bergabung ke Lobby ruang game dengan PIN & Nama",
)
@limiter.limit("60/minute")
def join_quest_room(
    request: Request,
    pin: str,
    payload: QuestRoomJoinRequest,
    db: Session = Depends(get_db),
) -> QuestRoomJoinResponse:
    _ = request
    clean_pin = _normalize_pin(pin)
    room = db.query(QuestRoom).filter(QuestRoom.pin == clean_pin).first()
    if not room:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"PIN game '{clean_pin}' tidak ditemukan. Cek kembali kode dari Guru ya!",
        )
    if room.status == "finished":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Game ini sudah selesai. Minta PIN game baru ke Guru ya!",
        )
    if room.status == "active":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Game sudah dimulai oleh Guru. Tunggu sesi berikutnya ya!",
        )

    clean_name = payload.display_name.strip()
    if not clean_name:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Nama peserta didik tidak boleh kosong.",
        )

    safe_cosmetics = {
        str(k)[:24]: str(v)[:40]
        for k, v in (payload.cosmetics or {}).items()
        if isinstance(k, str) and isinstance(v, str)
    }

    participant = QuestRoomParticipant(
        room_id=room.id,
        player_token=str(uuid4()),
        display_name=clean_name,
        character_id=(payload.character_id or "sapa").strip()[:30],
        cosmetics_json=safe_cosmetics,
        status="waiting",
    )
    db.add(participant)
    db.commit()
    db.refresh(participant)
    db.refresh(room)

    return QuestRoomJoinResponse(
        player_token=participant.player_token,
        participant=_serialize_participant(participant, rank=None),
        room=_build_room_detail(room, db, include_questions=False),
    )


@router.post(
    "/{pin}/start",
    response_model=QuestRoomDetailOut,
    summary="Guru memulai game (memicu countdown 3-2-1 di layar seluruh siswa)",
)
def start_quest_room(
    request: Request,
    pin: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
) -> QuestRoomDetailOut:
    clean_pin = _normalize_pin(pin)
    room = db.query(QuestRoom).filter(QuestRoom.pin == clean_pin).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ruang game tidak ditemukan.")
    if room.status == "finished":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Ruang game sudah berakhir.")
    if len(room.participants) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Belum ada peserta didik di Lobby. Tunggu minimal 1 siswa masuk dulu ya!",
        )

    now = datetime.now(timezone.utc)
    room.status = "active"
    room.started_at = room.started_at or now
    for participant in room.participants:
        if participant.status == "waiting":
            participant.status = "playing"
    db.commit()
    db.refresh(room)

    record_audit_log(
        db=db,
        user_id=current_user.id,
        action="QUEST_ROOM_START",
        target_id=f"pin:{room.pin}",
        request=request,
    )
    return _build_room_detail(room, db, include_questions=True)


@router.post(
    "/{pin}/finish",
    response_model=QuestRoomDetailOut,
    summary="Guru mengakhiri game dan menampilkan rekap final",
)
def finish_quest_room(
    request: Request,
    pin: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "researcher")),
) -> QuestRoomDetailOut:
    clean_pin = _normalize_pin(pin)
    room = db.query(QuestRoom).filter(QuestRoom.pin == clean_pin).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ruang game tidak ditemukan.")

    now = datetime.now(timezone.utc)
    room.status = "finished"
    room.finished_at = room.finished_at or now
    for participant in room.participants:
        if participant.status != "finished":
            participant.status = "finished"
            participant.finished_at = participant.finished_at or now
    db.commit()
    db.refresh(room)

    record_audit_log(
        db=db,
        user_id=current_user.id,
        action="QUEST_ROOM_FINISH",
        target_id=f"pin:{room.pin}",
        request=request,
    )
    return _build_room_detail(room, db, include_questions=True)


@router.post(
    "/{pin}/answer",
    response_model=QuestRoomAnswerResponse,
    summary="Peserta didik mengirim jawaban 1 soal secara real-time (self-paced)",
)
@limiter.limit("120/minute")
def submit_room_answer(
    request: Request,
    pin: str,
    payload: QuestRoomAnswerRequest,
    db: Session = Depends(get_db),
) -> QuestRoomAnswerResponse:
    _ = request
    clean_pin = _normalize_pin(pin)
    room = db.query(QuestRoom).filter(QuestRoom.pin == clean_pin).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Ruang game tidak ditemukan.")
    if room.status == "waiting":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Game belum dimulai oleh Guru.")
    if room.status == "finished":
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Game sudah diakhiri oleh Guru.")

    participant = (
        db.query(QuestRoomParticipant)
        .filter(
            QuestRoomParticipant.room_id == room.id,
            QuestRoomParticipant.player_token == payload.player_token,
        )
        .first()
    )
    if not participant:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Token peserta tidak valid.")

    if payload.question_id not in (room.question_ids or []):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Soal tidak termasuk dalam ruang game ini.")

    question = db.query(QuestQuestion).filter(QuestQuestion.id == payload.question_id).first()
    if not question:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Soal tidak ditemukan.")

    existing_answers = list(participant.answers_json or [])
    already_answered = any(a.get("question_id") == payload.question_id for a in existing_answers)

    if not already_answered:
        db.add(
            QuestResponse(
                question_id=question.id,
                session_id=f"room-{room.pin}-{participant.id}",
                user_choice=payload.user_choice,
            )
        )
        db.commit()

    all_responses = db.query(QuestResponse).filter(QuestResponse.question_id == question.id).all()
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

    is_aligned = majority == "Seimbang" or payload.user_choice == majority

    points_earned = 0
    if not already_answered:
        if is_aligned:
            # 100 base points + up to 50 speed bonus (faster thoughtful answer = higher score)
            clamped_ms = max(500, min(payload.response_time_ms, 20000))
            speed_bonus = int(round((20000 - clamped_ms) / 20000 * 50))
            points_earned = 100 + speed_bonus
            participant.aligned_count += 1
        else:
            # Encouraging participation points for SD students
            points_earned = 40

        existing_answers.append(
            {
                "question_id": question.id,
                "user_choice": payload.user_choice,
                "aligned": is_aligned,
                "points_earned": points_earned,
                "answered_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        participant.answers_json = existing_answers
        participant.answered_count = len(existing_answers)
        participant.current_question_index = min(participant.answered_count, room.question_count)
        participant.score += points_earned

        if participant.answered_count >= room.question_count:
            participant.status = "finished"
            participant.finished_at = datetime.now(timezone.utc)
        else:
            participant.status = "playing"

        db.commit()
        db.refresh(participant)

    comparison = QuestComparisonItem(
        question_id=question.id,
        category=question.category,
        question_text=question.question_text,
        user_choice=payload.user_choice,
        total_responses=total_resp,
        sopan_count=sopan_count,
        tidak_sopan_count=tidak_sopan_count,
        sopan_percent=sopan_pct,
        tidak_sopan_percent=tidak_sopan_pct,
        majority_choice=majority,
        aligned_with_majority=is_aligned,
    )

    return QuestRoomAnswerResponse(
        participant=_serialize_participant(participant, rank=None),
        comparison=comparison,
        points_earned=points_earned,
        is_finished=participant.status == "finished",
        room_status=room.status,
    )
