"""Fases 1-2 SST: Empresa, Trabalhador e ASO

Revision ID: 0003_sst_aso_vencimentos
Revises: 0002_exame_indexes
Create Date: 2026-12-05

Cria as 3 tabelas da Medicina do Trabalho (ver ROADMAP-SST.md Fases 1-2).
Idempotente: não falha se as tabelas já existirem (banco criado por
create_all a partir dos models).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision: str = "0003_sst_aso_vencimentos"
down_revision: Union[str, None] = "0002_exame_indexes"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _existing_tables() -> set:
    return set(inspect(op.get_bind()).get_table_names())


def upgrade() -> None:
    existing = _existing_tables()

    if "audiogram_empresas" not in existing:
        op.create_table(
            "audiogram_empresas",
            sa.Column("id_empresa", sa.Integer(), nullable=False),
            sa.Column("id_tenant", sa.Integer(), nullable=False),
            sa.Column("nm_razao_social", sa.String(200), nullable=False),
            sa.Column("nm_fantasia", sa.String(200), nullable=True),
            sa.Column("ds_cnpj", sa.String(20), nullable=True),
            sa.Column("ds_cnae", sa.String(20), nullable=True),
            sa.Column("nr_grau_risco", sa.Integer(), nullable=False, server_default="2"),
            sa.Column("ds_email", sa.String(200), nullable=True),
            sa.Column("ds_telefone", sa.String(30), nullable=True),
            sa.Column("ds_endereco", sa.String(300), nullable=True),
            sa.Column("fl_ativo", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("dt_criacao", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(["id_tenant"], ["audiogram_tenants.id_tenant"]),
            sa.PrimaryKeyConstraint("id_empresa"),
        )
        op.create_index("ix_audiogram_empresas_id_tenant", "audiogram_empresas", ["id_tenant"])

    if "audiogram_trabalhadores" not in existing:
        op.create_table(
            "audiogram_trabalhadores",
            sa.Column("id_trabalhador", sa.Integer(), nullable=False),
            sa.Column("id_tenant", sa.Integer(), nullable=False),
            sa.Column("id_empresa", sa.Integer(), nullable=False),
            sa.Column("nm_trabalhador", sa.String(200), nullable=False),
            sa.Column("ds_cpf", sa.String(14), nullable=False),
            sa.Column("dt_nascimento", sa.Date(), nullable=True),
            sa.Column("ds_funcao", sa.String(100), nullable=True),
            sa.Column("ds_setor", sa.String(100), nullable=True),
            sa.Column("dt_admissao", sa.Date(), nullable=True),
            sa.Column("fl_ativo", sa.Integer(), nullable=False, server_default="1"),
            sa.Column("dt_criacao", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.ForeignKeyConstraint(["id_tenant"], ["audiogram_tenants.id_tenant"]),
            sa.ForeignKeyConstraint(["id_empresa"], ["audiogram_empresas.id_empresa"]),
            sa.PrimaryKeyConstraint("id_trabalhador"),
        )
        op.create_index("ix_audiogram_trabalhadores_id_tenant", "audiogram_trabalhadores", ["id_tenant"])
        op.create_index("ix_audiogram_trabalhadores_id_empresa", "audiogram_trabalhadores", ["id_empresa"])

    if "audiogram_asos" not in existing:
        op.create_table(
            "audiogram_asos",
            sa.Column("id_aso", sa.Integer(), nullable=False),
            sa.Column("id_tenant", sa.Integer(), nullable=False),
            sa.Column("id_trabalhador", sa.Integer(), nullable=False),
            sa.Column("id_empresa", sa.Integer(), nullable=False),
            sa.Column("id_usuario", sa.Integer(), nullable=False),
            sa.Column("ds_tipo", sa.String(20), nullable=False),
            sa.Column("ds_resultado", sa.String(25), nullable=True),
            sa.Column("ds_riscos", sa.Text(), nullable=True),
            sa.Column("ds_exames_ids", sa.Text(), nullable=True),
            sa.Column("ds_restricoes", sa.Text(), nullable=True),
            sa.Column("ds_observacoes", sa.Text(), nullable=True),
            sa.Column("dt_aso", sa.Date(), nullable=False),
            sa.Column("dt_validade", sa.Date(), nullable=True),
            sa.Column("ds_status", sa.String(20), nullable=False, server_default="RASCUNHO"),
            sa.Column("dt_criacao", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
            sa.Column("dt_finalizacao", sa.DateTime(timezone=True), nullable=True),
            sa.ForeignKeyConstraint(["id_tenant"], ["audiogram_tenants.id_tenant"]),
            sa.ForeignKeyConstraint(["id_trabalhador"], ["audiogram_trabalhadores.id_trabalhador"]),
            sa.ForeignKeyConstraint(["id_empresa"], ["audiogram_empresas.id_empresa"]),
            sa.ForeignKeyConstraint(["id_usuario"], ["audiogram_usuarios.id_usuario"]),
            sa.PrimaryKeyConstraint("id_aso"),
        )
        op.create_index("ix_audiogram_asos_id_tenant", "audiogram_asos", ["id_tenant"])
        op.create_index("ix_audiogram_asos_id_trabalhador", "audiogram_asos", ["id_trabalhador"])


def downgrade() -> None:
    existing = _existing_tables()
    if "audiogram_asos" in existing:
        op.drop_index("ix_audiogram_asos_id_trabalhador", table_name="audiogram_asos")
        op.drop_index("ix_audiogram_asos_id_tenant", table_name="audiogram_asos")
        op.drop_table("audiogram_asos")
    if "audiogram_trabalhadores" in existing:
        op.drop_index("ix_audiogram_trabalhadores_id_empresa", table_name="audiogram_trabalhadores")
        op.drop_index("ix_audiogram_trabalhadores_id_tenant", table_name="audiogram_trabalhadores")
        op.drop_table("audiogram_trabalhadores")
    if "audiogram_empresas" in existing:
        op.drop_index("ix_audiogram_empresas_id_tenant", table_name="audiogram_empresas")
        op.drop_table("audiogram_empresas")
