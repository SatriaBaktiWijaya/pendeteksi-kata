from contextlib import asynccontextmanager
import logging

from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import SessionLocal, get_db, init_db
from app.limiter import limiter
from app.models import AnalysisResultRecord, KnowledgeBase, Project, User
from app.routers import auth, batch, feedback, quest, quest_rooms
from app.schemas import (
    AnalysisResult,
    AnalyzeRequest,
    ChiSquareRequest,
    ChiSquareResponse,
    DemoAnalyzeRequest,
    KnowledgeBaseItem,
)
from app.security import ensure_default_users, require_roles
from app.services.analyzer import (
    AnalyzerConfigError,
    AnalyzerServiceError,
    HybridPragmaLensAnalyzer,
)
from app.services.local_ml import get_local_ml_engine
from app.services.stats import compute_chi_square
from app.taxonomy import TAXONOMY_BY_CODE

logger = logging.getLogger("pragmalens.security")
settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    with SessionLocal() as db:
        ensure_default_users(db)
    if settings.preload_ml_on_startup:
        try:
            get_local_ml_engine()._ensure_loaded()
        except Exception as exc:  # pragma: no cover - fallback stays lazy
            logger.warning("Preload ML saat startup gagal (akan lazy-load): %s", exc)
    yield


app = FastAPI(
    title="ASIK! / BahasaAsik API — Telkom University",
    description=(
        "Sistem Analisis Kesantunan Bahasa (BahasaAsik) & Paralinguistic Quest "
        "(Ruang Santun — Ilmu Komunikasi Telkom University) dengan Keamanan OWASP Top 10 "
        "(RBAC JWT HttpOnly Cookie, Rate Limiting, Anti-CSV Injection, Audit Log)."
    ),
    version="1.3.0",
    lifespan=lifespan,
)

# Rate Limiting (slowapi)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Strict CORS from .env (ALLOWED_ORIGINS) + HTTPS regex (Vercel, HF Spaces, Cloudflare Tunnel, ruangsantun.com)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=settings.cors_origin_regex or None,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


# OWASP Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    if settings.allow_hf_iframe:
        response.headers["Content-Security-Policy"] = (
            "frame-ancestors 'self' https://huggingface.co https://*.hf.space"
        )
    else:
        response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


# Safe HTTP 500 handler (never leak stack trace to client)
@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Terjadi kesalahan internal pada server."},
    )


app.include_router(auth.router)
app.include_router(quest.router)
app.include_router(quest_rooms.router)
app.include_router(batch.router)
app.include_router(feedback.router)


@app.get("/", tags=["Health"])
def read_root() -> dict[str, str]:
    return {
        "app": "ASIK! / BahasaAsik API — Ruang Santun Telkom University",
        "status": "ok",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", tags=["Health"])
def health_check(db: Session = Depends(get_db)) -> dict[str, str | int | bool]:
    kb_count = db.query(KnowledgeBase).count()
    ml_status = get_local_ml_engine().get_status()
    return {
        "status": "healthy",
        "knowledge_base_entries": kb_count,
        "ml_engine": str(ml_status["active_model"]),
        "ml_loaded": bool(ml_status["loaded"]),
    }


@app.get("/api/taxonomy", tags=["Taxonomy"])
def list_taxonomy() -> list[dict[str, str | int]]:
    return [
        {
            "category_code": cat.code,
            "main_category": cat.main_category,
            "category_name": cat.category_name,
            "description": cat.description,
        }
        for cat in TAXONOMY_BY_CODE.values()
    ]


@app.get(
    "/api/knowledge-base",
    response_model=list[KnowledgeBaseItem],
    summary="Daftar kamus kata/pola di knowledge_base (Terautentikasi)",
    tags=["Knowledge Base"],
)
def list_knowledge_base(
    source: str | None = Query(default=None, pattern="^(dataset|ai_learned)$"),
    limit: int = Query(default=100, ge=1, le=500),
    _: User = Depends(require_roles("admin", "researcher", "guest")),
    db: Session = Depends(get_db),
) -> list[KnowledgeBase]:
    query = db.query(KnowledgeBase)
    if source:
        query = query.filter(KnowledgeBase.source == source)
    return query.order_by(KnowledgeBase.frequency.desc(), KnowledgeBase.id.desc()).limit(limit).all()


@app.post(
    "/api/demo/analyze",
    response_model=AnalysisResult,
    summary="Live Text Demo Publik (1 kalimat maks 280 karakter, tanpa login, 15 req/menit)",
    tags=["Analysis"],
)
@limiter.limit("15/minute")
def demo_analyze_text(
    request: Request,
    payload: DemoAnalyzeRequest,
    db: Session = Depends(get_db),
) -> AnalysisResult:
    _ = request
    analyzer = HybridPragmaLensAnalyzer(get_settings(), db)
    try:
        results = analyzer.analyze_texts([payload.text])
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

    return results[0]


@app.post(
    "/api/analyze",
    response_model=list[AnalysisResult],
    summary="Hybrid Analysis (Dataset-First + Gemini AI Auto-Learning, maks 20 req/menit)",
    tags=["Analysis"],
)
@limiter.limit("20/minute")
def analyze_texts(
    request: Request,
    payload: AnalyzeRequest,
    db: Session = Depends(get_db),
) -> list[AnalysisResult]:
    _ = request
    if payload.project_id is not None:
        project = db.query(Project).filter(Project.id == payload.project_id).first()
        if project is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project dengan ID {payload.project_id} tidak ditemukan.",
            )

    analyzer = HybridPragmaLensAnalyzer(get_settings(), db)
    try:
        analyzed = analyzer.analyze_texts(payload.texts)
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

    saved_results: list[AnalysisResult] = []
    for item in analyzed:
        db.add(
            AnalysisResultRecord(
                id=item.id,
                project_id=payload.project_id,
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
        )
        saved_results.append(item.model_copy(update={"project_id": payload.project_id}))
    db.commit()

    return saved_results


@app.post(
    "/api/stats/chi-square",
    response_model=ChiSquareResponse,
    summary="Hitung uji statistik Chi-Square Goodness-of-Fit (kode 1-11)",
    tags=["Statistics"],
)
def calculate_chi_square(payload: ChiSquareRequest) -> ChiSquareResponse:
    try:
        return compute_chi_square(
            category_codes=payload.category_codes,
            include_zero_categories=payload.include_zero_categories,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc
