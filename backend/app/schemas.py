from datetime import datetime
from typing import Any, Literal
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, field_validator

MainCategoryType = Literal["Kesopanan", "Ketidaksopanan"]
CategoryNameType = Literal[
    "Kesopanan positif",
    "Kesopanan negatif",
    "Sarkastik",
    "Menghina",
    "Ironi",
    "Memarahi",
    "Teguran",
    "Kritik berlebihan",
    "Provokatif",
    "Keluhan/emosional",
    "Bahasa berulang",
]
DetectionSourceType = Literal["dataset", "ai_learned", "auto_label"]
FeedbackStatusType = Literal["pending", "approved", "rejected"]
AutoLabelRuleType = Literal["exact", "phrase_combo"]
QuestCategoryType = Literal["emoji", "capslock"]
QuestStatusType = Literal["approved", "pending", "rejected"]
QuestChoiceType = Literal["Sopan", "Tidak Sopan"]


class AnalyzeRequest(BaseModel):
    texts: list[str] = Field(
        ...,
        min_length=1,
        max_length=100,
        description="Daftar komentar/tuturan Bahasa Indonesia yang akan dianalisis.",
    )
    project_id: int | None = Field(
        default=None,
        description="Opsional: simpan hasil analisis ke project workspace tertentu.",
    )

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "texts": [
                    "Terima kasih banyak atas penjelasannya, sangat membantu kami.",
                    "Wah, keren banget pelayanannya, nunggu 2 jam doang.",
                    "Mohon maaf sebelumnya, izin menyampaikan masukan terkait jadwal rapat.",
                ]
            }
        }
    )

    @field_validator("texts")
    @classmethod
    def validate_texts_not_blank(cls, value: list[str]) -> list[str]:
        cleaned: list[str] = []
        for idx, text in enumerate(value):
            stripped = text.strip()
            if not stripped:
                raise ValueError(f"Teks pada indeks {idx} tidak boleh kosong.")
            cleaned.append(stripped)
        return cleaned


class DemoAnalyzeRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=2,
        max_length=280,
        description="Satu kalimat pendek (maks 280 karakter) untuk Live Text Demo publik.",
    )

    @field_validator("text")
    @classmethod
    def validate_text_not_blank(cls, value: str) -> str:
        stripped = value.strip()
        if len(stripped) < 2:
            raise ValueError("Teks minimal 2 karakter.")
        return stripped


class TopPredictionItem(BaseModel):
    category_code: int = Field(..., ge=1, le=11)
    category_name: CategoryNameType
    main_category: MainCategoryType
    probability: float = Field(..., ge=0.0, le=100.0)


class TopPredictionItem(BaseModel):
    category_code: int = Field(..., ge=1, le=11)
    category_name: CategoryNameType
    main_category: MainCategoryType
    probability: float = Field(..., ge=0.0, le=100.0)


class AnalysisResult(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str = Field(
        default_factory=lambda: str(uuid4()),
        description="UUID unik untuk setiap hasil analisis.",
    )
    project_id: int | None = Field(
        default=None,
        description="ID project tempat hasil disimpan (jika ada).",
    )
    original_text: str = Field(..., description="Teks asli yang dianalisis.")
    main_category: MainCategoryType = Field(
        ...,
        description="Kategori utama: 'Kesopanan' atau 'Ketidaksopanan'.",
    )
    category_code: int = Field(
        ...,
        ge=1,
        le=11,
        description="Kode kategori resmi Telkom University (1-11).",
    )
    category_name: CategoryNameType = Field(
        ...,
        description="Nama kategori resmi dari 11 kategori taksonomi riset.",
    )
    detection_source: DetectionSourceType = Field(
        ...,
        description="Sumber deteksi: 'dataset' (knowledge_base) atau 'ai_learned' (Gemini API).",
    )
    detected_keywords: list[str] = Field(
        default_factory=list,
        description="Kata kunci/pola utama yang terdeteksi atau dipelajari ke knowledge_base.",
    )
    highlighted_phrases: list[str] = Field(
        default_factory=list,
        description="Kata atau frasa pemicu persis dari teks asli.",
    )
    confidence_score: int = Field(
        ...,
        ge=0,
        le=100,
        description="Skor keyakinan klasifikasi (0-100).",
    )
    reasoning: str = Field(
        ...,
        description="Penjelasan singkat 1-2 kalimat dalam Bahasa Indonesia.",
    )
    is_manually_edited: bool = Field(
        default=False,
        description="True jika label sudah diverifikasi/dikoreksi manual oleh peneliti.",
    )
    researcher_note: str | None = Field(
        default=None,
        description="Catatan validasi peneliti (opsional).",
    )
    top_predictions: list[TopPredictionItem] = Field(
        default_factory=list,
        description="Distribusi probabilitas Top-3 kategori dari model ML (jika dianalisis oleh model lokal).",
    )
    paralinguistic_signals: list[str] = Field(
        default_factory=list,
        description="Tag singkat sinyal paralinguistik terdeteksi (Capslock, Emoji, Partikel, Mitigasi).",
    )


class GeminiAnalysisItem(BaseModel):
    index: int = Field(..., ge=0)
    category_code: int = Field(..., ge=1, le=11)
    detected_keywords: list[str] = Field(default_factory=list)
    highlighted_phrases: list[str] = Field(default_factory=list)
    confidence_score: int = Field(..., ge=0, le=100)
    reasoning: str


class GeminiBatchResponse(BaseModel):
    results: list[GeminiAnalysisItem]


class KnowledgeBaseItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    keyword_or_pattern: str
    main_category: str
    category_code: int
    category_name: str
    source: str
    is_verified: bool
    frequency: int
    created_at: datetime


class KnowledgeBasePatchRequest(BaseModel):
    category_code: int | None = Field(default=None, ge=1, le=11)
    is_verified: bool | None = None
    keyword_or_pattern: str | None = Field(default=None, min_length=2, max_length=255)


class ResultPatchRequest(BaseModel):
    category_code: int | None = Field(default=None, ge=1, le=11)
    is_manually_edited: bool | None = Field(default=True)
    researcher_note: str | None = None
    reasoning: str | None = None


class ChiSquareRequest(BaseModel):
    category_codes: list[int] = Field(
        ...,
        min_length=2,
        description="Array kode hasil klasifikasi (masing-masing bernilai 1 sampai 11).",
    )
    include_zero_categories: bool = Field(
        default=False,
        description=(
            "Jika False (default standar SPSS), hanya kategori dengan Observed N > 0 yang dihitung. "
            "Jika True, seluruh 11 kategori dimasukkan ke uji Chi-Square."
        ),
    )

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "category_codes": [1, 1, 2, 3, 3, 3, 4, 5, 8, 10, 10, 11],
                "include_zero_categories": False,
            }
        }
    )

    @field_validator("category_codes")
    @classmethod
    def validate_codes(cls, value: list[int]) -> list[int]:
        for idx, code in enumerate(value):
            if code < 1 or code > 11:
                raise ValueError(
                    f"Kode pada indeks {idx} tidak valid ({code}). Wajib bernilai 1 sampai 11."
                )
        return value


class ChiSquareCategoryStat(BaseModel):
    category_code: int
    main_category: str
    category_name: str
    observed_n: int
    expected_n: float
    residual: float


class ChiSquareResponse(BaseModel):
    total_n: int
    categories: list[ChiSquareCategoryStat]
    chi_square: float
    df: int
    p_value: float
    is_significant: bool
    alpha: float = 0.05
    interpretation: str


# ========================
# PARALINGUISTIC QUEST
# ========================
class QuestQuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: QuestCategoryType
    question_text: str
    status: QuestStatusType
    submitted_by: str | None = None
    created_at: datetime


class QuestStartResponse(BaseModel):
    session_id: str
    category: QuestCategoryType
    questions: list[QuestQuestionOut]


class QuestAnswerItem(BaseModel):
    question_id: int
    user_choice: QuestChoiceType


class QuestSubmitRequest(BaseModel):
    session_id: str | None = Field(
        default=None,
        description="Opsional: session_id dari /api/quest/start. Jika kosong akan dibuat otomatis.",
    )
    answers: list[QuestAnswerItem] = Field(..., min_length=1, max_length=20)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "session_id": "quest-demo-001",
                "answers": [
                    {"question_id": 1, "user_choice": "Sopan"},
                    {"question_id": 2, "user_choice": "Tidak Sopan"},
                    {"question_id": 3, "user_choice": "Tidak Sopan"},
                    {"question_id": 4, "user_choice": "Sopan"},
                    {"question_id": 5, "user_choice": "Tidak Sopan"},
                ],
            }
        }
    )


class QuestComparisonItem(BaseModel):
    question_id: int
    category: str
    question_text: str
    user_choice: QuestChoiceType
    total_responses: int
    sopan_count: int
    tidak_sopan_count: int
    sopan_percent: float
    tidak_sopan_percent: float
    majority_choice: str
    aligned_with_majority: bool


class QuestSubmitResponse(BaseModel):
    session_id: str
    total_answered: int
    alignment_rate_percent: float
    summary_text: str
    comparisons: list[QuestComparisonItem]


class QuestProposeRequest(BaseModel):
    category: QuestCategoryType
    question_text: str = Field(..., min_length=5, max_length=500)
    submitted_by: str | None = Field(default=None, max_length=100)

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "category": "emoji",
                "question_text": "Oke deh terserah kamu aja 🙃🙂",
                "submitted_by": "Mahasiswa Ilkom 2024",
            }
        }
    )


class QuestModerationRequest(BaseModel):
    status: Literal["approved", "rejected"]


class QuestQuestionStat(BaseModel):
    question_id: int
    category: str
    question_text: str
    total_responses: int
    sopan_count: int
    tidak_sopan_count: int
    sopan_percent: float
    tidak_sopan_percent: float


class QuestCategoryQuickCount(BaseModel):
    category: str
    total_responses: int
    sopan_count: int
    tidak_sopan_count: int
    sopan_percent: float
    tidak_sopan_percent: float


class QuestQuickCountResponse(BaseModel):
    total_participants: int
    total_responses: int
    by_category: list[QuestCategoryQuickCount]
    by_question: list[QuestQuestionStat]


# ========================
# PROJECTS & BATCH UPLOAD
# ========================
class ProjectCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    description: str | None = None


class ProjectOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None = None
    created_at: datetime
    results_count: int = 0


class UploadPreviewResponse(BaseModel):
    filename: str
    columns: list[str]
    total_rows: int
    sample_rows: list[dict[str, Any]]


class KeywordFrequencyItem(BaseModel):
    keyword: str
    n: int
    f: float


class BatchAnalyzeResponse(BaseModel):
    project_id: int
    project_name: str
    total_processed: int
    dataset_hits: int
    ai_learned_hits: int
    results: list[AnalysisResult]
    keyword_frequencies: list[KeywordFrequencyItem]
    chi_square: ChiSquareResponse | None = None


# ========================
# AUTHENTICATION & AUDIT
# ========================
UserRoleType = Literal["admin", "researcher", "guest"]


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=4, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: UserRoleType
    created_at: datetime


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int | None = None
    action: str
    target_id: str | None = None
    ip_address: str | None = None
    timestamp: datetime


# ========================
# LIVE CLASSROOM QUEST ROOMS (GURU HOST & PESERTA DIDIK)
# ========================
QuestRoomCategoryType = Literal["emoji", "capslock", "mixed"]
QuestRoomStatusType = Literal["waiting", "active", "finished"]
QuestParticipantStatusType = Literal["waiting", "playing", "finished"]


class QuestRoomCreateRequest(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    category: QuestRoomCategoryType = Field(default="mixed")
    question_count: int = Field(default=5, ge=3, le=10)


class QuestRoomJoinRequest(BaseModel):
    display_name: str = Field(..., min_length=1, max_length=80)
    character_id: str = Field(default="sapa", max_length=30)
    cosmetics: dict[str, str] = Field(default_factory=dict)


class QuestRoomAnswerRequest(BaseModel):
    player_token: str = Field(..., min_length=8, max_length=64)
    question_id: int
    user_choice: QuestChoiceType
    response_time_ms: int = Field(default=4000, ge=0, le=300000)


class QuestRoomParticipantOut(BaseModel):
    id: int
    display_name: str
    character_id: str
    cosmetics: dict[str, str] = Field(default_factory=dict)
    current_question_index: int
    answered_count: int
    aligned_count: int
    score: int
    status: QuestParticipantStatusType
    rank: int | None = None
    joined_at: datetime
    finished_at: datetime | None = None


class QuestRoomSummaryOut(BaseModel):
    id: int
    pin: str
    title: str
    category: QuestRoomCategoryType
    question_count: int
    status: QuestRoomStatusType
    host_name: str
    participant_count: int
    finished_count: int
    started_at: datetime | None = None
    finished_at: datetime | None = None
    created_at: datetime


class QuestRoomDetailOut(BaseModel):
    id: int
    pin: str
    title: str
    category: QuestRoomCategoryType
    question_count: int
    status: QuestRoomStatusType
    host_name: str
    started_at: datetime | None = None
    finished_at: datetime | None = None
    created_at: datetime
    participant_count: int
    show_leaderboard: bool
    participants: list[QuestRoomParticipantOut]
    questions: list[QuestQuestionOut] = Field(default_factory=list)


class QuestRoomJoinResponse(BaseModel):
    player_token: str
    participant: QuestRoomParticipantOut
    room: QuestRoomDetailOut


class QuestRoomAnswerResponse(BaseModel):
    participant: QuestRoomParticipantOut
    comparison: QuestComparisonItem
    points_earned: int
    is_finished: bool
    room_status: QuestRoomStatusType


# ========================
# FEEDBACK & AUTO-LABELING
# ========================
class LabelFeedbackCreateRequest(BaseModel):
    original_text: str = Field(..., min_length=2, max_length=1000)
    model_category_code: int = Field(..., ge=1, le=11)
    model_confidence: int = Field(default=0, ge=0, le=100)
    model_engine: str = Field(default="BahasaAsik", max_length=64)
    user_category_code: int = Field(..., ge=1, le=11)
    user_note: str | None = Field(default=None, max_length=500)
    suggested_pattern: str | None = Field(default=None, max_length=300)
    source_page: Literal["live_demo", "dashboard", "manual"] = "live_demo"
    submitted_by: str | None = Field(default=None, max_length=120)
    auto_approve: bool = False
    rule_type: AutoLabelRuleType = "exact"


class LabelFeedbackReviewRequest(BaseModel):
    status: Literal["approved", "rejected"]
    final_category_code: int | None = Field(default=None, ge=1, le=11)
    promote_to_auto_label: bool = True
    rule_type: AutoLabelRuleType = "exact"
    custom_pattern: str | None = Field(default=None, max_length=300)
    rule_note: str | None = Field(default=None, max_length=500)


class LabelFeedbackOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    original_text: str
    normalized_text: str
    model_category_code: int
    model_category_name: str
    model_confidence: int
    model_engine: str
    user_category_code: int
    user_category_name: str
    user_note: str | None = None
    suggested_pattern: str | None = None
    source_page: str
    submitted_by: str | None = None
    status: FeedbackStatusType
    final_category_code: int | None = None
    final_category_name: str | None = None
    reviewed_by: str | None = None
    reviewed_at: datetime | None = None
    created_at: datetime


class AutoLabelRuleCreateRequest(BaseModel):
    rule_type: AutoLabelRuleType = "phrase_combo"
    pattern: str = Field(..., min_length=2, max_length=500)
    category_code: int = Field(..., ge=1, le=11)
    note: str | None = Field(default=None, max_length=500)
    is_active: bool = True


class AutoLabelRulePatchRequest(BaseModel):
    rule_type: AutoLabelRuleType | None = None
    pattern: str | None = Field(default=None, min_length=2, max_length=500)
    category_code: int | None = Field(default=None, ge=1, le=11)
    note: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None


class AutoLabelRuleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    rule_type: AutoLabelRuleType
    pattern: str
    category_code: int
    main_category: str
    category_name: str
    note: str | None = None
    source: str
    is_active: bool
    hit_count: int
    created_by: str | None = None
    created_at: datetime
