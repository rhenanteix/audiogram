"""initial schema

Revision ID: 0001_initial
Revises:
Create Date: 2026-12-04

Cria o schema completo a partir dos models (Base.metadata). Para evoluções
seguintes, usar autogenerate (`alembic revision --autogenerate`).
"""
from typing import Sequence, Union

from alembic import op

from app.db.session import Base
from app.db import models  # noqa: F401 — registra os models no metadata

revision: str = "0001_initial"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    Base.metadata.create_all(bind=op.get_bind())


def downgrade() -> None:
    Base.metadata.drop_all(bind=op.get_bind())