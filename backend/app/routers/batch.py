from collections import Counter
import io
import re
from typing import Any, Literal

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile, status
from fastapi.responses import StreamingResponse
import pandas as pd
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.limiter import limiter
from app.models import AnalysisResultRecord, KnowledgeBase, Project, User
from app.schemas import (
    AnalysisResult,
    BatchAnalyzeResponse,
    KeywordFrequencyItem,
    KnowledgeBaseItem,
    KnowledgeBasePatchRequest,
    ProjectCreateRequest,
    ProjectOut,
    ResultPatchRequest,
    UploadPreviewResponse,
)
from app.security import require_roles
from app.services.analyzer import (
    AnalyzerConfigError,
    AnalyzerServiceError,
    HybridPragmaLensAnalyzer,
    invalidate_analyzer_cache,
)
from app.services.audit import record_audit_log
from app.services.stats import compute_chi_square
from app.taxonomy import get_category_by_code

router = APIRouter()

ALLOWED_CSV_MIMES = {
    "text/csv",
    "application/csv",
    "text/plain",
    "application/vnd.ms-excel",
    "application/octet-stream",
}
ALLOWED_XLSX_MIMES = {
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/zip",
    "application/octet-stream",
}
FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def sanitize_csv_cell(value: Any) -> Any:
    """Prevent CSV/Excel Formula Injection by prefixing dangerous leading characters with '."""
    if not isinstance(value, str):
        return value
    if value and value[0] in FORMULA_PREFIXES:
        return f"'{value}"
    return value


def _validate_and_read_upload(file: UploadFile, content: bytes) -> pd.DataFrame:
    settings = get_settings()
    if not content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File yang diunggah kosong.",
        )

    if len(content) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Ukuran file melebihi batas maksimal 5MB.",
        )

    filename = (file.filename or "").strip().lower()
    content_type = (file.content_type or "").split(";")[0].strip().lower()

    if filename.endswith(".csv"):
        if content_type and content_type not in ALLOWED_CSV_MIMES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"MIME type '{content_type}' tidak valid untuk file CSV.",
            )
        # Tolak file biner/ZIP yang menyamar sebagai .csv
        if content.startswith(b"PK\x03\x04") or b"\x00" in content[:1024]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Konten file tidak sesuai dengan format teks CSV yang valid.",
            )
        try:
            return pd.read_csv(io.BytesIO(content))
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Gagal membaca struktur CSV. Pastikan format file valid.",
            ) from exc

    if filename.endswith(".xlsx"):
        if content_type and content_type not in ALLOWED_XLSX_MIMES:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"MIME type '{content_type}' tidak valid untuk file XLSX.",
            )
        # Validasi magic bytes ZIP (standar OOXML .xlsx)
        if not content.startswith(b"PK\x03\x04"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Signature file tidak valid untuk dokumen Excel (.xlsx).",
            )
        try:
            return pd.read_excel(io.BytesIO(content), engine="openpyxl")
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Gagal membaca workbook Excel (.xlsx).",
            ) from exc

    raise HTTPException(
        status_code=status.HTTP_400_BAD_REQUEST,
        detail="Format file tidak didukung. Hanya file .csv dan .xlsx yang diizinkan.",
    )


def _persist_analysis_results(
    db: Session,
    results: list[AnalysisResult],
    project_id: int | None,
) -> list[AnalysisResult]:
    saved: list[AnalysisResult] = []
    for item in results:
        record = AnalysisResultRecord(
            id=item.id,
            project_id=project_id,
            original_text=item.original_text,
            main_category=item.main_category,
            category_code=item.category_code,
            category_name=item.category_name,
            detection_source=item.detection_source,
            detected_keywords=item.detected_keywords,
            highlighted_phrases=item.highlighted_phrases,
            confidence_score=item.confidence_score,
            reasoning=item.reasoning,
            is_manually_edited=False,
            researcher_note=None,
        )
        db.add(record)
        saved.append(item.model_copy(update={"project_id": project_id}))

    db.commit()
    return saved


@router.post(
    "/api/projects",
    response_model=ProjectOut,
    status_code=status.HTTP_201_CREATED,
    summary="Buat workspace riset (Project) baru",
    tags=["Projects"],
)
def create_project(
    payload: ProjectCreateRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> ProjectOut:
    project = Project(
        name=payload.name.strip(),
        description=payload.description.strip() if payload.description else None,
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    record_audit_log(
        db,
        user_id=current_user.id,
        action="CREATE_PROJECT",
        target_id=project.id,
        request=request,
    )

    return ProjectOut(
        id=project.id,
        name=project.name,
        description=project.description,
        created_at=project.created_at,
        results_count=0,
    )


@router.get(
    "/api/projects",
    response_model=list[ProjectOut],
    summary="Daftar semua workspace riset (Projects)",
    tags=["Projects"],
)
def list_projects(
    _: User = Depends(require_roles("admin", "researcher", "guest")),
    db: Session = Depends(get_db),
) -> list[ProjectOut]:
    projects = db.query(Project).order_by(Project.created_at.desc()).all()
    return [
        ProjectOut(
            id=p.id,
            name=p.name,
            description=p.description,
            created_at=p.created_at,
            results_count=len(p.results),
        )
        for p in projects
    ]


@router.post(
    "/api/upload/preview",
    response_model=UploadPreviewResponse,
    summary="Pratinjau kolom dan 5 baris sampel dari file CSV/Excel (maks 5MB)",
    tags=["Batch Upload"],
)
async def preview_upload(
    file: UploadFile = File(..., description="File .csv atau .xlsx (maks 5MB)."),
    _: User = Depends(require_roles("admin", "researcher")),
) -> UploadPreviewResponse:
    content = await file.read()
    df = _validate_and_read_upload(file, content)
    df_clean = df.dropna(how="all")

    sample_df = df_clean.head(5).fillna("")
    sample_rows = [
        {str(col): str(val) for col, val in row.items()}
        for row in sample_df.to_dict(orient="records")
    ]

    return UploadPreviewResponse(
        filename=file.filename or "uploaded_file",
        columns=[str(col) for col in df_clean.columns],
        total_rows=int(len(df_clean)),
        sample_rows=sample_rows,
    )


@router.post(
    "/api/analyze-batch",
    response_model=BatchAnalyzeResponse,
    summary="Analisis batch file CSV/Excel (maks 5MB, 5 req/menit)",
    tags=["Batch Upload"],
)
@limiter.limit("5/minute")
async def analyze_batch(
    request: Request,
    file: UploadFile = File(..., description="File .csv atau .xlsx berisi korpus komentar (maks 5MB)."),
    text_column: str = Form(..., description="Nama kolom yang berisi teks komentar."),
    project_id: int | None = Form(
        default=None,
        description="Opsional: ID project tujuan. Jika kosong, project baru dibuat otomatis.",
    ),
    project_name: str | None = Form(
        default=None,
        description="Opsional: Nama project baru jika project_id tidak diisi.",
    ),
    max_rows: int = Form(
        default=100,
        ge=1,
        le=500,
        description="Batas maksimal baris teks yang diproses dalam satu batch.",
    ),
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> BatchAnalyzeResponse:
    content = await file.read()
    df = _validate_and_read_upload(file, content)

    column_names = [str(col) for col in df.columns]
    if text_column not in column_names:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Kolom '{text_column}' tidak ditemukan. Kolom tersedia: {column_names}",
        )

    texts = [
        str(val).strip()
        for val in df[text_column].dropna().tolist()
        if str(val).strip()
    ][:max_rows]

    if not texts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Kolom '{text_column}' tidak memiliki teks valid untuk dianalisis.",
        )

    if project_id is not None:
        project = db.query(Project).filter(Project.id == project_id).first()
        if project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project dengan ID {project_id} tidak ditemukan.",
            )
    else:
        auto_name = (project_name or "").strip() or f"Batch: {file.filename or 'Dataset'}"
        project = Project(name=auto_name, description=f"Impor batch kolom '{text_column}'")
        db.add(project)
        db.commit()
        db.refresh(project)
        record_audit_log(
            db,
            user_id=current_user.id,
            action="CREATE_PROJECT",
            target_id=project.id,
            request=request,
        )

    analyzer = HybridPragmaLensAnalyzer(get_settings(), db)
    try:
        analyzed = analyzer.analyze_texts(texts)
    except AnalyzerConfigError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc
    except AnalyzerServiceError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc

    saved_results = _persist_analysis_results(db, analyzed, project.id)

    keyword_counter: Counter[str] = Counter()
    for item in saved_results:
        for kw in item.detected_keywords:
            cleaned = kw.strip().lower()
            if cleaned:
                keyword_counter[cleaned] += 1

    total_keyword_hits = sum(keyword_counter.values())
    keyword_frequencies = [
        KeywordFrequencyItem(
            keyword=kw,
            n=count,
            f=round((count / total_keyword_hits) * 100, 2) if total_keyword_hits else 0.0,
        )
        for kw, count in keyword_counter.most_common()
    ]

    codes = [item.category_code for item in saved_results]
    chi_square_result = None
    if len(set(codes)) >= 2:
        chi_square_result = compute_chi_square(codes, include_zero_categories=False)

    dataset_hits = sum(1 for r in saved_results if r.detection_source == "dataset")
    ai_learned_hits = len(saved_results) - dataset_hits

    return BatchAnalyzeResponse(
        project_id=project.id,
        project_name=project.name,
        total_processed=len(saved_results),
        dataset_hits=dataset_hits,
        ai_learned_hits=ai_learned_hits,
        results=saved_results,
        keyword_frequencies=keyword_frequencies,
        chi_square=chi_square_result,
    )


@router.patch(
    "/api/results/{result_id}",
    response_model=AnalysisResult,
    summary="Validasi atau koreksi manual label hasil analisis oleh peneliti",
    tags=["Human-in-the-Loop"],
)
def patch_analysis_result(
    result_id: str,
    payload: ResultPatchRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> AnalysisResult:
    record = db.query(AnalysisResultRecord).filter(AnalysisResultRecord.id == result_id).first()
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Hasil analisis dengan ID '{result_id}' tidak ditemukan.",
        )

    if payload.category_code is not None:
        cat = get_category_by_code(payload.category_code)
        record.category_code = cat.code
        record.main_category = cat.main_category
        record.category_name = cat.category_name

    record.is_manually_edited = (
        payload.is_manually_edited if payload.is_manually_edited is not None else True
    )

    if payload.researcher_note is not None:
        record.researcher_note = payload.researcher_note.strip() or None

    if payload.reasoning is not None and payload.reasoning.strip():
        record.reasoning = payload.reasoning.strip()

    db.commit()
    db.refresh(record)

    record_audit_log(
        db,
        user_id=current_user.id,
        action="MANUAL_EDIT_LABEL",
        target_id=record.id,
        request=request,
    )

    return AnalysisResult.model_validate(record)


@router.patch(
    "/api/knowledge-base/{kb_id}",
    response_model=KnowledgeBaseItem,
    summary="Validasi atau koreksi entri kamus knowledge_base oleh peneliti",
    tags=["Knowledge Base"],
)
def patch_knowledge_base_item(
    kb_id: int,
    payload: KnowledgeBasePatchRequest,
    request: Request,
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> KnowledgeBase:
    entry = db.query(KnowledgeBase).filter(KnowledgeBase.id == kb_id).first()
    if entry is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Entri knowledge_base dengan ID {kb_id} tidak ditemukan.",
        )

    if payload.category_code is not None:
        cat = get_category_by_code(payload.category_code)
        entry.category_code = cat.code
        entry.main_category = cat.main_category
        entry.category_name = cat.category_name

    if payload.is_verified is not None:
        entry.is_verified = payload.is_verified

    if payload.keyword_or_pattern is not None:
        normalized = re.sub(r"\s+", " ", payload.keyword_or_pattern.strip().lower())
        conflict = (
            db.query(KnowledgeBase)
            .filter(KnowledgeBase.keyword_or_pattern == normalized, KnowledgeBase.id != kb_id)
            .first()
        )
        if conflict is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Keyword '{normalized}' sudah ada pada ID {conflict.id}.",
            )
        entry.keyword_or_pattern = normalized

    db.commit()
    invalidate_analyzer_cache()
    db.refresh(entry)

    record_audit_log(
        db,
        user_id=current_user.id,
        action="VERIFY_AI_MEMORY",
        target_id=entry.id,
        request=request,
    )

    return entry


@router.get(
    "/api/projects/{project_id}/export",
    summary="Export hasil riset project ke XLSX atau CSV (kode 1-11 + Anti-CSV Injection)",
    tags=["Projects"],
)
def export_project_results(
    project_id: int,
    request: Request,
    format: Literal["xlsx", "csv"] = Query(default="xlsx", description="Format ekspor: xlsx atau csv."),
    current_user: User = Depends(require_roles("admin", "researcher")),
    db: Session = Depends(get_db),
) -> StreamingResponse:
    project = db.query(Project).filter(Project.id == project_id).first()
    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Project dengan ID {project_id} tidak ditemukan.",
        )

    records = (
        db.query(AnalysisResultRecord)
        .filter(AnalysisResultRecord.project_id == project_id)
        .order_by(AnalysisResultRecord.created_at.asc())
        .all()
    )

    rows = [
        {
            "result_id": sanitize_csv_cell(r.id),
            "original_text": sanitize_csv_cell(r.original_text),
            "main_category_code": 1 if r.main_category == "Kesopanan" else 2,
            "main_category": sanitize_csv_cell(r.main_category),
            "category_code": r.category_code,
            "category_name": sanitize_csv_cell(r.category_name),
            "detection_source": sanitize_csv_cell(r.detection_source),
            "detected_keywords": sanitize_csv_cell("; ".join(r.detected_keywords or [])),
            "highlighted_phrases": sanitize_csv_cell("; ".join(r.highlighted_phrases or [])),
            "confidence_score": r.confidence_score,
            "reasoning": sanitize_csv_cell(r.reasoning),
            "is_manually_edited": 1 if r.is_manually_edited else 0,
            "researcher_note": sanitize_csv_cell(r.researcher_note or ""),
            "created_at": r.created_at.isoformat() if r.created_at else "",
        }
        for r in records
    ]

    record_audit_log(
        db,
        user_id=current_user.id,
        action="EXPORT_DATA",
        target_id=f"project:{project.id}:{format}",
        request=request,
    )

    df = pd.DataFrame(rows)
    safe_slug = re.sub(r"[^a-z0-9]+", "-", project.name.lower()).strip("-") or f"project-{project.id}"

    if format == "csv":
        buffer = io.StringIO()
        df.to_csv(buffer, index=False, encoding="utf-8-sig")
        csv_bytes = buffer.getvalue().encode("utf-8-sig")
        return StreamingResponse(
            io.BytesIO(csv_bytes),
            media_type="text/csv; charset=utf-8",
            headers={
                "Content-Disposition": f'attachment; filename="pragmalens-{safe_slug}.csv"'
            },
        )

    xlsx_buffer = io.BytesIO()
    with pd.ExcelWriter(xlsx_buffer, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Analysis_Results")
    xlsx_buffer.seek(0)

    return StreamingResponse(
        xlsx_buffer,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": f'attachment; filename="pragmalens-{safe_slug}.xlsx"'
        },
    )
