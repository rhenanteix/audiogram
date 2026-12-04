"""add indexes on audiogram_exames (id_usuario, id_paciente)

Revision ID: 0002_exame_indexes
Revises: 0001_initial
Create Date: 2026-12-04

Índices para acelerar as consultas mais comuns (exames por usuário e por
paciente). Idempotente: não falha se o índice já existir (ex.: banco fresco
criado pelo 0001 via create_all, que já reflete os models).
"""
from typing import Sequence, Union

from alembic import op
from sqlalchemy import inspect

revision: str = "0002_exame_indexes"
down_revision: Union[str, None] = "0001_initial"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

_TABLE = "audiogram_exames"
_INDEXES = [
    ("ix_audiogram_exames_id_usuario", "id_usuario"),
    ("ix_audiogram_exames_id_paciente", "id_paciente"),
]


def _existing_indexes() -> set:
    bind = op.get_bind()
    return {ix["name"] for ix in inspect(bind).get_indexes(_TABLE)}


def upgrade() -> None:
    existing = _existing_indexes()
    for name, column in _INDEXES:
        if name not in existing:
            op.create_index(name, _TABLE, [column], unique=False)


def downgrade() -> None:
    existing = _existing_indexes()
    for name, _column in _INDEXES:
        if name in existing:
            op.drop_index(name, table_name=_TABLE)