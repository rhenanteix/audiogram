"""criar tabela audiogram_contatos para leads da landing

Revision ID: d1593e67d1f5
Revises: 5bc0a5f4eb31
Create Date: 2026-12-09 21:43:11.574518
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'd1593e67d1f5'
down_revision: Union[str, None] = '5bc0a5f4eb31'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Usar SQL bruto para compatibilidade total SQLite + PostgreSQL
    if op.get_bind().dialect.name == 'postgresql':
        op.execute("""
            CREATE TABLE IF NOT EXISTS audiogram_contatos (
                id_contato SERIAL PRIMARY KEY,
                nm_primeiro_nome VARCHAR(100) NOT NULL,
                nm_sobrenome VARCHAR(100) NOT NULL,
                ds_email VARCHAR(200) NOT NULL,
                ds_empresa VARCHAR(200),
                ds_tamanho_empresa VARCHAR(50),
                ds_observacao TEXT,
                fl_ativo INTEGER NOT NULL DEFAULT 1,
                dt_criacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
            )
        """)
        op.execute("""
            CREATE INDEX IF NOT EXISTS ix_audiogram_contatos_ds_email ON audiogram_contatos(ds_email)
        """)
        op.execute("""
            CREATE INDEX IF NOT EXISTS ix_audiogram_contatos_id_contato ON audiogram_contatos(id_contato)
        """)
    else:
        # SQLite
        op.execute("""
            CREATE TABLE IF NOT EXISTS audiogram_contatos (
                id_contato INTEGER NOT NULL PRIMARY KEY,
                nm_primeiro_nome VARCHAR(100) NOT NULL,
                nm_sobrenome VARCHAR(100) NOT NULL,
                ds_email VARCHAR(200) NOT NULL,
                ds_empresa VARCHAR(200),
                ds_tamanho_empresa VARCHAR(50),
                ds_observacao TEXT,
                fl_ativo INTEGER NOT NULL DEFAULT 1,
                dt_criacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP)
            )
        """)
        op.execute("""
            CREATE INDEX IF NOT EXISTS ix_audiogram_contatos_ds_email ON audiogram_contatos(ds_email)
        """)
        op.execute("""
            CREATE INDEX IF NOT EXISTS ix_audiogram_contatos_id_contato ON audiogram_contatos(id_contato)
        """)


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_audiogram_contatos_id_contato")
    op.execute("DROP INDEX IF EXISTS ix_audiogram_contatos_ds_email")
    op.execute("DROP TABLE IF EXISTS audiogram_contatos")
