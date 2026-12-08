"""add patient and longitudinal models

Revision ID: 7d947703044c
Revises: 0002_exame_indexes
Create Date: 2026-12-08 14:47:43.328180
"""
from typing import Sequence, Union

from alembic import op
from sqlalchemy import inspect, text
import sqlalchemy as sa


revision: str = '7d947703044c'
down_revision: Union[str, None] = '0002_exame_indexes'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _table_exists(table_name: str) -> bool:
    """Verifica se a tabela existe no banco atual."""
    bind = op.get_bind()
    return table_name in inspect(bind).get_table_names()


def _fk_exists(constraint_name: str, table_name: str) -> bool:
    """Verifica se a foreign key existe."""
    bind = op.get_bind()
    for fk in inspect(bind).get_foreign_keys(table_name):
        if fk.get('name') == constraint_name:
            return True
    return False


def upgrade() -> None:
    # Create pacientes table
    if not _table_exists('audiogram_pacientes'):
        op.create_table(
            'audiogram_pacientes',
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('nm_paciente', sa.String(200), nullable=False),
            sa.Column('dt_nascimento', sa.Date(), nullable=True),
            sa.Column('ds_sexo', sa.String(1), nullable=True),
            sa.Column('ds_documento', sa.String(30), nullable=True),
            sa.Column('ds_email', sa.String(200), nullable=True),
            sa.Column('ds_telefone', sa.String(30), nullable=True),
            sa.Column('ds_endereco', sa.String(300), nullable=True),
            sa.Column('ds_observacoes', sa.String(2000), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), default=1, nullable=False),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.PrimaryKeyConstraint('id_paciente'),
        )
        op.create_index('ix_audiogram_pacientes_id_tenant', 'audiogram_pacientes', ['id_tenant'], unique=False)
        op.create_index('ix_audiogram_pacientes_ds_documento', 'audiogram_pacientes', ['ds_documento'], unique=False)

    # Create queixas table
    if not _table_exists('audiogram_queixas'):
        op.create_table(
            'audiogram_queixas',
            sa.Column('id_queixa', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_queixa', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('ds_queixa', sa.Text(), nullable=False),
            sa.Column('fl_ativo', sa.Integer(), default=1, nullable=False),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_queixa'),
        )
        op.create_index('ix_audiogram_queixas_id_tenant', 'audiogram_queixas', ['id_tenant'], unique=False)
        op.create_index('ix_audiogram_queixas_id_paciente', 'audiogram_queixas', ['id_paciente'], unique=False)

    # Create retornos table
    if not _table_exists('audiogram_retornos'):
        op.create_table(
            'audiogram_retornos',
            sa.Column('id_retorno', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_retorno', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('ds_retorno', sa.Text(), nullable=False),
            sa.Column('id_exame_origem', sa.Integer(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), default=1, nullable=False),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.ForeignKeyConstraint(['id_exame_origem'], ['audiogram_exames.id_exame'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_retorno'),
        )
        op.create_index('ix_audiogram_retornos_id_tenant', 'audiogram_retornos', ['id_tenant'], unique=False)
        op.create_index('ix_audiogram_retornos_id_paciente', 'audiogram_retornos', ['id_paciente'], unique=False)

    # Create encaminhamentos table
    if not _table_exists('audiogram_encaminhamentos'):
        op.create_table(
            'audiogram_encaminhamentos',
            sa.Column('id_encaminhamento', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_encaminhamento', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('ds_destino', sa.String(200), nullable=False),
            sa.Column('ds_motivo', sa.Text(), nullable=True),
            sa.Column('ds_status', sa.String(20), default='PENDENTE', nullable=False),
            sa.Column('fl_ativo', sa.Integer(), default=1, nullable=False),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_encaminhamento'),
        )
        op.create_index('ix_audiogram_encaminhamentos_id_tenant', 'audiogram_encaminhamentos', ['id_tenant'], unique=False)
        op.create_index('ix_audiogram_encaminhamentos_id_paciente', 'audiogram_encaminhamentos', ['id_paciente'], unique=False)

    # Create planos_acompanhamento table
    if not _table_exists('audiogram_planos_acompanhamento'):
        op.create_table(
            'audiogram_planos_acompanhamento',
            sa.Column('id_plano', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_plano', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('ds_plano', sa.Text(), nullable=False),
            sa.Column('ds_status', sa.String(20), default='EM_ANDAMENTO', nullable=False),
            sa.Column('dt_proximo_retorno', sa.Date(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), default=1, nullable=False),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_plano'),
        )
        op.create_index('ix_audiogram_planos_acompanhamento_id_tenant', 'audiogram_planos_acompanhamento', ['id_tenant'], unique=False)
        op.create_index('ix_audiogram_planos_acompanhamento_id_paciente', 'audiogram_planos_acompanhamento', ['id_paciente'], unique=False)

    # Create timeline_eventos table
    if not _table_exists('audiogram_timeline_eventos'):
        op.create_table(
            'audiogram_timeline_eventos',
            sa.Column('id_evento', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('ds_tipo', sa.Enum('EXAME', 'LAUDO', 'QUEIXA', 'RETORNO', 'ENCAMINHAMENTO', 'PLANO', name='tipo_evento_timeline'), nullable=False),
            sa.Column('id_referencia', sa.Integer(), nullable=True),
            sa.Column('dt_evento', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.Column('ds_resumo', sa.String(500), nullable=True),
            sa.Column('ds_detalhes', sa.Text(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), default=1, nullable=False),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('CURRENT_TIMESTAMP'), nullable=False),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_evento'),
        )
        op.create_index('ix_audiogram_timeline_eventos_id_tenant', 'audiogram_timeline_eventos', ['id_tenant'], unique=False)
        op.create_index('ix_audiogram_timeline_eventos_id_paciente', 'audiogram_timeline_eventos', ['id_paciente'], unique=False)
        op.create_index('ix_audiogram_timeline_eventos_dt_evento', 'audiogram_timeline_eventos', ['dt_evento'], unique=False)

    # Add foreign key to audiogram_exames for id_paciente (use batch mode for SQLite compatibility)
    if not _fk_exists('fk_audiogram_exames_id_paciente', 'audiogram_exames'):
        with op.batch_alter_table('audiogram_exames') as batch_op:
            batch_op.create_foreign_key('fk_audiogram_exames_id_paciente', 'audiogram_pacientes', ['id_paciente'], ['id_paciente'])


def downgrade() -> None:
    # Drop foreign key first
    if _fk_exists('fk_audiogram_exames_id_paciente', 'audiogram_exames'):
        with op.batch_alter_table('audiogram_exames') as batch_op:
            batch_op.drop_constraint('fk_audiogram_exames_id_paciente', type_='foreignkey')

    # Drop tables in reverse order
    for table_name, indexes in [
        ('audiogram_timeline_eventos', ['ix_audiogram_timeline_eventos_dt_evento', 'ix_audiogram_timeline_eventos_id_paciente', 'ix_audiogram_timeline_eventos_id_tenant']),
        ('audiogram_planos_acompanhamento', ['ix_audiogram_planos_acompanhamento_id_paciente', 'ix_audiogram_planos_acompanhamento_id_tenant']),
        ('audiogram_encaminhamentos', ['ix_audiogram_encaminhamentos_id_paciente', 'ix_audiogram_encaminhamentos_id_tenant']),
        ('audiogram_retornos', ['ix_audiogram_retornos_id_paciente', 'ix_audiogram_retornos_id_tenant']),
        ('audiogram_queixas', ['ix_audiogram_queixas_id_paciente', 'ix_audiogram_queixas_id_tenant']),
        ('audiogram_pacientes', ['ix_audiogram_pacientes_ds_documento', 'ix_audiogram_pacientes_id_tenant']),
    ]:
        if _table_exists(table_name):
            for idx in indexes:
                try:
                    op.drop_index(idx, table_name=table_name)
                except Exception:
                    pass
            op.drop_table(table_name)