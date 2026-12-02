# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.router import api_router
from app.config import settings
from app.db.seed import init_db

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


@app.get("/", tags=["Health"])
def health_check():
    """Checks whether the API is up and running."""
    return {"status": "ok", "version": "1.0.0"}

