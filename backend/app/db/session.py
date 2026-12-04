# app/db/session.py
import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings

logger = logging.getLogger(__name__)

# Garante que o diretório do arquivo SQLite exista (ex.: /app/data/audiogram.db)
_db_url = settings.DATABASE_URL
_is_sqlite = _db_url.startswith("sqlite")

if _is_sqlite:
    _db_path = _db_url.replace("sqlite:///", "")
    if _db_path and _db_path != ":memory:":
        _db_dir = os.path.dirname(_db_path)
        if _db_dir:
            try:
                os.makedirs(_db_dir, exist_ok=True)
            except OSError:
                pass

# Engine: SQLite (Community/local) ou PostgreSQL com pool (SaaS/Enterprise).
_engine_kwargs: dict = {
    "echo": settings.APP_ENV == "development",
    "pool_pre_ping": True,
}

if _is_sqlite:
    # SQLite exige check_same_thread=False para uso com threads (FastAPI).
    _engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    # PostgreSQL (ou outro): pool de conexões para produção.
    _engine_kwargs.update(
        {
            "pool_size": settings.DB_POOL_SIZE,
            "max_overflow": settings.DB_MAX_OVERFLOW,
            "pool_recycle": settings.DB_POOL_RECYCLE,
        }
    )

engine = create_engine(_db_url, **_engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass