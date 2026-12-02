# app/db/session.py
import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings

logger = logging.getLogger(__name__)

# Garante que o diretório do arquivo SQLite exista (ex.: /app/data/audiogram.db)
_db_path = settings.DATABASE_URL.replace("sqlite:///", "")
if _db_path and _db_path != ":memory:":
    _db_dir = os.path.dirname(_db_path)
    if _db_dir:
        try:
            os.makedirs(_db_dir, exist_ok=True)
        except OSError:
            pass

engine = create_engine(
    settings.DATABASE_URL,
    echo=settings.APP_ENV == "development",
    connect_args={"check_same_thread": False},
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass