# app/main.py
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.router import api_router
from app.config import settings
from app.db.seed import init_db

logger = logging.getLogger(__name__)

try:
    init_db()
except Exception:
    # Banco não disponível no momento da importação (ex.: FS somente leitura
    # fora do Docker). O init será feito na primeira requisição ou nos testes.
    pass

app = FastAPI(
    title="Audiogram — White-label Audiometry",
    description="API for generating and managing audiometry reports (white-label, multi-tenant).",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")


@app.on_event("startup")
def _apply_migrations_on_startup() -> None:
    """Aplica `alembic upgrade head` quando RUN_MIGRATIONS=true (Render/Postgres)."""
    if not settings.RUN_MIGRATIONS:
        return
    try:
        from alembic import command
        from alembic.config import Config

        command.upgrade(Config("alembic.ini"), "head")
        logger.info("Migrations aplicadas no startup (alembic upgrade head).")
    except Exception as exc:  # noqa: BLE001 — não derruba o app por falha de migração
        logger.warning("Falha ao aplicar migrations no startup: %s", exc)


@app.get("/", tags=["Health"])
def health_check():
    """Checks whether the API is up and running."""
    return {"status": "ok", "version": "1.0.0"}

