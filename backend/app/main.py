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

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import Response

class _CORSMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        origin = request.headers.get("origin")
        host = request.headers.get("host")
        ua = request.headers.get("user-agent", "")[:80]
        logger.info("REQ %s %s | origin=%s host=%s ua=%s", request.method, request.url.path, origin, host, ua)
        # Preflight
        if request.method == "OPTIONS":
            # Allow all origins for now - production fix
            allow = True
            if allow:
                logger.info("CORS preflight ALLOW: %s", origin)
                return Response(
                    status_code=200,
                    headers={
                        "Access-Control-Allow-Origin": origin or "*",
                        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
                        "Access-Control-Allow-Headers": "Authorization,Content-Type,X-Tenant-ID",
                        "Access-Control-Max-Age": "86400",
                        "Vary": "Origin",
                    },
                )
            logger.warning("CORS preflight BLOCKED: origin=%s", origin)
            return Response(status_code=400)
        # Request normal
        try:
            response = await call_next(request)
        except Exception as exc:
            logger.exception("Erro não tratado no middleware: %s", exc)
            response = Response(
                content='{"detail":"Internal Server Error"}',
                status_code=500,
                media_type="application/json",
            )
        if origin:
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
            logger.error("FALHA CRÍTICA: não foi possível aplicar migrações. Encerrando.")
            raise

    # 2. Seed (tenant padrão + admin) — roda sempre, usa SessionLocal do app
    try:
        from app.db.session import SessionLocal
        from sqlalchemy import create_engine, text
        from app.db.session import Base

        engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True)
        Base.metadata.create_all(bind=engine)
        init_db(engine_=engine)
        logger.info("Seed (tenant + admin) verificado/aplicado no startup.")

        # 3. Garantir que ds_lateralidade seja VARCHAR(10) no PostgreSQL
        # (corrige caso a migracao Alembic nao tenha aplicado a alteracao)
        with engine.connect() as conn:
            if conn.dialect.name == 'postgresql':
                try:
                    conn.execute(text(
                        "ALTER TABLE audiogram_dispositivos_auditivos "
                        "ALTER COLUMN ds_lateralidade TYPE VARCHAR(10)"
                    ))
                    conn.commit()
                    logger.info("Coluna ds_lateralidade ajustada para VARCHAR(10).")
                except Exception as exc:
                    # Ignora se ja for VARCHAR(10) ou se a tabela nao existir ainda
                    logger.warning("Nao foi possível ajustar ds_lateralidade: %s", exc)
    except Exception as exc:  # noqa: BLE001
        if settings.APP_ENV == "production":
            logger.error("FALHA CRÍTICA: não foi possível aplicar seed. Encerrando.")
            raise
        logger.warning("Falha ao rodar seed no startup: %s", exc)


@app.get("/", tags=["Health"])
def health_check():
    """Checks whether the API is up and running."""
    return {"status": "ok", "version": "1.0.0"}