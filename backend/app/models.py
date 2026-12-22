from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, JSON, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class KnowledgeBase(Base):
    __tablename__ = "knowledge_base"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    keyword_or_pattern: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        unique=True,
        index=True,
    )
    main_category: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    category_code: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    source: Mapped[str] = mapped_column(String(20), nullable=False, default="dataset", index=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    frequency: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


class QuestQuestion(Base):
    __tablename__ = "quest_questions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    category: Mapped[str] = mapped_column(String(20), nullable=False, index=True)  # "emoji" | "capslock"
    question_text: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="pending",
        index=True,
    )  # "approved" | "pending" | "rejected"
    submitted_by: Mapped[str | None] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    responses: Mapped[list["QuestResponse"]] = relationship(
        "QuestResponse",
        back_populates="question",
        cascade="all, delete-orphan",
    )


class QuestResponse(Base):
    __tablename__ = "quest_responses"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    question_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("quest_questions.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    session_id: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    user_choice: Mapped[str] = mapped_column(String(20), nullable=False)  # "Sopan" | "Tidak Sopan"
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    question: Mapped[QuestQuestion] = relationship("QuestQuestion", back_populates="responses")


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    results: Mapped[list["AnalysisResultRecord"]] = relationship(
        "AnalysisResultRecord",
        back_populates="project",
        cascade="all, delete-orphan",
    )


class AnalysisResultRecord(Base):
    __tablename__ = "analysis_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    project_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("projects.id", ondelete="CASCADE"),
        nullable=True,
        index=True,
    )
    original_text: Mapped[str] = mapped_column(Text, nullable=False)
    main_category: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    category_code: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    detection_source: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True,
    )  # "dataset" | "ai_learned"
    detected_keywords: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    highlighted_phrases: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    confidence_score: Mapped[int] = mapped_column(Integer, nullable=False)
    reasoning: Mapped[str] = mapped_column(Text, nullable=False)
    is_manually_edited: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    researcher_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    project: Mapped[Project | None] = relationship("Project", back_populates="results")


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    role: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="researcher",
        index=True,
    )  # "admin" | "researcher" | "guest"
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    action: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    target_id: Mapped[str | None] = mapped_column(String(100), nullable=True)
    ip_address: Mapped[str | None] = mapped_column(String(64), nullable=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        index=True,
        default=lambda: datetime.now(timezone.utc),
    )


class QuestRoom(Base):
    __tablename__ = "quest_rooms"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pin: Mapped[str] = mapped_column(String(8), nullable=False, unique=True, index=True)
    title: Mapped[str] = mapped_column(String(160), nullable=False)
    category: Mapped[str] = mapped_column(String(20), nullable=False, default="mixed")  # "emoji" | "capslock" | "mixed"
    question_count: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="waiting",
        index=True,
    )  # "waiting" | "active" | "finished"
    host_user_id: Mapped[int | None] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    host_name: Mapped[str] = mapped_column(String(150), nullable=False, default="Guru")
    question_ids: Mapped[list[int]] = mapped_column(JSON, nullable=False, default=list)
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )

    participants: Mapped[list["QuestRoomParticipant"]] = relationship(
        "QuestRoomParticipant",
        back_populates="room",
        cascade="all, delete-orphan",
    )


class QuestRoomParticipant(Base):
    __tablename__ = "quest_room_participants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    room_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("quest_rooms.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    player_token: Mapped[str] = mapped_column(String(64), nullable=False, unique=True, index=True)
    display_name: Mapped[str] = mapped_column(String(80), nullable=False)
    character_id: Mapped[str] = mapped_column(String(30), nullable=False, default="sapa")
    cosmetics_json: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    current_question_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    answered_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    aligned_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    score: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="waiting",
    )  # "waiting" | "playing" | "finished"
    answers_json: Mapped[list[dict]] = mapped_column(JSON, nullable=False, default=list)
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    room: Mapped[QuestRoom] = relationship("QuestRoom", back_populates="participants")


class LabelFeedback(Base):
    __tablename__ = "label_feedbacks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    original_text: Mapped[str] = mapped_column(Text, nullable=False)
    normalized_text: Mapped[str] = mapped_column(Text, nullable=False, index=True)
    model_category_code: Mapped[int] = mapped_column(Integer, nullable=False)
    model_category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    model_confidence: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    model_engine: Mapped[str] = mapped_column(String(64), nullable=False, default="BahasaAsik")
    user_category_code: Mapped[int] = mapped_column(Integer, nullable=False)
    user_category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    user_note: Mapped[str | None] = mapped_column(Text, nullable=True)
    suggested_pattern: Mapped[str | None] = mapped_column(Text, nullable=True)
    source_page: Mapped[str] = mapped_column(String(32), nullable=False, default="live_demo")
    submitted_by: Mapped[str | None] = mapped_column(String(120), nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending", index=True)
    final_category_code: Mapped[int | None] = mapped_column(Integer, nullable=True)
    final_category_name: Mapped[str | None] = mapped_column(String(100), nullable=True)
    reviewed_by: Mapped[str | None] = mapped_column(String(120), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        index=True,
        default=lambda: datetime.now(timezone.utc),
    )


class AutoLabelRule(Base):
    __tablename__ = "auto_label_rules"
    __table_args__ = (UniqueConstraint("rule_type", "pattern", name="uq_auto_label_rules_type_pattern"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    rule_type: Mapped[str] = mapped_column(String(20), nullable=False, index=True)  # "exact" | "phrase_combo"
    pattern: Mapped[str] = mapped_column(Text, nullable=False)
    category_code: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    main_category: Mapped[str] = mapped_column(String(50), nullable=False)
    category_name: Mapped[str] = mapped_column(String(100), nullable=False)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)
    source: Mapped[str] = mapped_column(String(32), nullable=False, default="manual")
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True, index=True)
    hit_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_by: Mapped[str | None] = mapped_column(String(120), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
    )
