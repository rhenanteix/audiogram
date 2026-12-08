# app/main.py
import logging

from fastapi import FastAPI
from app.api.v1.router import api_router
from app.config import settings
from app.db.seed import init_db

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Audiogram — White-label Audiometry",
    description="API for generating and managing audiometry reports (white-label, multi-tenant).",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS customizado: aceita lista + regex para Vercel previews (*.vercel.app)
import re as _re
_raw_origins = settings.CORS_ORIGINS
if isinstance(_raw_origins, str):
    import json as _json
    try:
        _raw_origins = _json.loads(_raw_origins)
    except Exception:
        _raw_origins = [_raw_origins]

# Normaliza origens (remove trailing slash)
def _norm(origin: str) -> str:
    return origin.rstrip("/")

_ALLOWED_ORIGINS = {_norm(o) for o in _raw_origins + [
    "https://audiometria.ribeiraconnect.com.br",
    "https://audiometria-ribeiraconnect.vercel.app",
    "https://audiometria-ribeiraconnect-git-main.vercel.app",
]}
_VERCEL_RE = _re.compile(r"^https://audiometria-ribeiraconnect(-[a-z0-9]+)?\.vercel\.app$")

def _is_allowed_origin(origin: str) -> bool:
    if not origin:
        return False
    norm = _norm(origin)
    if norm in _ALLOWED_ORIGINS:
        return True
    return bool(_VERCEL_RE.match(norm))

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

class _CORSMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        origin = request.headers.get("origin")
        # Preflight
        if request.method == "OPTIONS":
            if origin and _is_allowed_origin(origin):
                logger.debug("CORS preflight OK: %s", origin)
                return Response(
                    status_code=200,
                    headers={
                        "Access-Control-Allow-Origin": origin,
                        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
                        "Access-Control-Allow-Headers": "Authorization,Content-Type,X-Tenant-ID",
                        "Access-Control-Max-Age": "86400",
                        "Vary": "Origin",
                    },
                )
            logger.warning("CORS preflight BLOCKED: %s", origin)
            return Response(status_code=400)
        # Request normal
        response = await call_next(request)
        if origin and _is_allowed_origin(origin):
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Vary"] = "Origin"
        return response

# Middleware ANTES do router
app.add_middleware(_CORSMiddleware)

app.include_router(api_router, prefix="/api/v1")


@app.on_event("startup")
def _startup_migrations_and_seed() -> None:
    """Aplica migrações (se RUN_MIGRATIONS) e roda seed do tenant/admin."""
    # 1. Migrações
    if settings.RUN_MIGRATIONS:
        try:
            from alembic import command
            from alembic.config import Config

            command.upgrade(Config("alembic.ini"), "head")
            logger.info("Migrations aplicadas no startup (alembic upgrade head).")
        except Exception as exc:  # noqa: BLE001
            logger.warning("Falha ao aplicar migrations no startup: %s", exc)

    # 2. Seed (tenant padrão + admin) — roda sempre, usa SessionLocal do app
    try:
        from app.db.session import SessionLocal
        from sqlalchemy import create_engine
        from app.db.session import Base

        engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
        Base.metadata.create_all(bind=engine)
        init_db(engine_=engine)
        logger.info("Seed (tenant + admin) verificado/aplicado no startup.")
    except Exception as exc:  # noqa: BLE001
        logger.warning("Falha ao rodar seed no startup: %s", exc)


@app.get("/", tags=["Health"])
def health_check():
    """Checks whether the API is up and running."""
    return {"status": "ok", "version": "1.0.0"}