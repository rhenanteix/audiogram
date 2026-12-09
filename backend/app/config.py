# app/config.py
import logging
from pydantic_settings import BaseSettings
from functools import lru_cache

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    # Banco de dados (SQLite por padrão)
    DATABASE_URL: str = "sqlite:////app/data/audiogram.db"

    # Segurança JWT
    SECRET_KEY: str = "dev-secret-key-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480  # 8 horas

    # Senha do admin inicial (obrigatória em produção, gerada via env)
    ADMIN_PASSWORD: str = "admin"

    # Ambiente
    APP_ENV: str = "development"
    CORS_ORIGINS: list[str] = ["*"]

    # White-label / Multi-tenancy
    APP_NAME: str = "Audiogram"
    APP_SHORT_NAME: str = "audiogram"
    DEFAULT_TENANT_SLUG: str = "clinica"
    TENANT_HEADER: str = "X-Tenant-ID"
    DEFAULT_PRIMARY_COLOR: str = "#667eea"
    DEFAULT_SECONDARY_COLOR: str = "#764ba2"

    # Licenciamento Open-Core (Enterprise). Vazio = Community.
    AUDIOGRAM_LICENSE_KEY: str = ""

    # Verificação de e-mail no onboarding (requer SMTP configurado).
    REQUIRE_EMAIL_VERIFICATION: bool = False
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_FROM: str = ""
    APP_BASE_URL: str = "http://localhost:5173"

    # Pool de conexões (PostgreSQL/Enterprise). Ignorado no SQLite.
    DB_POOL_SIZE: int = 10
    DB_MAX_OVERFLOW: int = 20
    DB_POOL_RECYCLE: int = 1800

    # Aplica `alembic upgrade head` no startup (útil no Render/Postgres).
    RUN_MIGRATIONS: bool = False

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

    def __init__(self, **data):
        super().__init__(**data)
        logger.debug(f"Settings loaded - DB: {self.DATABASE_URL}")
        if self.APP_ENV == "production":
            if self.SECRET_KEY == "dev-secret-key-change-me":
                raise ValueError(
                    "SECRET_KEY padrão não permitido em produção. "
                    "Defina SECRET_KEY via variável de ambiente (use scripts/generate-secret-key.sh)."
                )
            if self.ADMIN_PASSWORD == "admin":
                raise ValueError(
                    "ADMIN_PASSWORD padrão 'admin' não permitido em produção. "
                    "Defina ADMIN_PASSWORD via variável de ambiente com uma senha segura."
                )
            if self.CORS_ORIGINS == ["*"]:
                raise ValueError(
                    "CORS_ORIGINS aberto (*) não permitido em produção. "
                    "Defina CORS_ORIGINS com os domínios reais (ex: [\"https://seudominio.com.br\"])."
                )


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
