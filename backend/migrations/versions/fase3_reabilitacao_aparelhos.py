"""fase3 dispositivos auditivos, adaptacoes, ajustes, devolucoes, acompanhamentos, questionarios, revisoes

Revision ID: fase3_reabilitacao_aparelhos
Revises: 16fa95fdc4c9
Create Date: 2026-12-09 18:00:00.000000
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'fase3_reabilitacao_aparelhos'
down_revision: Union[str, None] = '16fa95fdc4c9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _table_exists(table_name: str) -> bool:
    bind = op.get_bind()
    return table_name in __import__('sqlalchemy', fromlist=['inspect']).inspect(bind).get_table_names()


def _index_exists(index_name: str) -> bool:
    bind = op.get_bind()
    if bind.dialect.name == 'sqlite':
        res = bind.execute(
            sa.text("SELECT name FROM sqlite_master WHERE type='index' AND name=:i"),
            {"i": index_name},
        )
        return res.fetchone() is not None
    return False


def upgrade() -> None:
    conn = op.get_bind()
    is_sqlite = conn.dialect.name == 'sqlite'

    # ── Tabela: audiogram_dispositivos_auditivos ──
    if not _table_exists('audiogram_dispositivos_auditivos'):
        op.create_table(
            'audiogram_dispositivos_auditivos',
            sa.Column('id_dispositivo', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('ds_fabricante', sa.String(length=100), nullable=True),
            sa.Column('ds_modelo', sa.String(length=100), nullable=True),
            sa.Column('ds_tipo', sa.String(length=50), nullable=True),
            sa.Column('ds_lateralidade', sa.String(length=2), nullable=True),
            sa.Column('ds_numero_serie', sa.String(length=100), nullable=True),
            sa.Column('ds_identificador_interno', sa.String(length=100), nullable=True),
            sa.Column('ds_estilo_tecnologia', sa.String(length=50), nullable=True),
            sa.Column('ds_canal_configuracao', sa.String(length=50), nullable=True),
            sa.Column('dt_prescricao', sa.DateTime(timezone=True), nullable=True),
            sa.Column('dt_entrega', sa.DateTime(timezone=True), nullable=True),
            sa.Column('dt_inicio_uso', sa.DateTime(timezone=True), nullable=True),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='PRESCRITO'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('ds_tipo_origem', sa.String(length=30), nullable=True),
            sa.Column('id_origem', sa.Integer(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_dispositivo'),
        )
    if not _index_exists('ix_audiogram_dispositivos_auditivos_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_dispositivos_auditivos_id_dispositivo'), 'audiogram_dispositivos_auditivos', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_dispositivos_auditivos_id_paciente'):
        op.create_index(op.f('ix_audiogram_dispositivos_auditivos_id_paciente'), 'audiogram_dispositivos_auditivos', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_dispositivos_auditivos_id_tenant'):
        op.create_index(op.f('ix_audiogram_dispositivos_auditivos_id_tenant'), 'audiogram_dispositivos_auditivos', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_dispositivo_historico_status ──
    if not _table_exists('audiogram_dispositivo_historico_status'):
        op.create_table(
            'audiogram_dispositivo_historico_status',
            sa.Column('id_historico', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_mudanca', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('ds_status_anterior', sa.String(length=30), nullable=True),
            sa.Column('ds_status_novo', sa.String(length=30), nullable=False),
            sa.Column('ds_observacao', sa.Text(), nullable=True),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_historico'),
        )
    if not _index_exists('ix_audiogram_dispositivo_historico_status_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_dispositivo_historico_status_id_dispositivo'), 'audiogram_dispositivo_historico_status', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_dispositivo_historico_status_id_historico'):
        op.create_index(op.f('ix_audiogram_dispositivo_historico_status_id_historico'), 'audiogram_dispositivo_historico_status', ['id_historico'], unique=False)
    if not _index_exists('ix_audiogram_dispositivo_historico_status_id_tenant'):
        op.create_index(op.f('ix_audiogram_dispositivo_historico_status_id_tenant'), 'audiogram_dispositivo_historico_status', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_adaptacoes ──
    if not _table_exists('audiogram_adaptacoes'):
        op.create_table(
            'audiogram_adaptacoes',
            sa.Column('id_adaptacao', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_adaptacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('ds_procedimento', sa.Text(), nullable=True),
            sa.Column('ds_configuracao_utilizada', sa.Text(), nullable=True),
            sa.Column('ds_ouvido_direito', sa.Text(), nullable=True),
            sa.Column('ds_ouvido_esquerdo', sa.Text(), nullable=True),
            sa.Column('ds_orientacao_entregue', sa.Text(), nullable=True),
            sa.Column('ds_experiencia_inicial', sa.Text(), nullable=True),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='EM_ANDAMENTO'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('ds_tipo_origem', sa.String(length=30), nullable=True),
            sa.Column('id_origem', sa.Integer(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_adaptacao'),
        )
    if not _index_exists('ix_audiogram_adaptacoes_id_adaptacao'):
        op.create_index(op.f('ix_audiogram_adaptacoes_id_adaptacao'), 'audiogram_adaptacoes', ['id_adaptacao'], unique=False)
    if not _index_exists('ix_audiogram_adaptacoes_id_paciente'):
        op.create_index(op.f('ix_audiogram_adaptacoes_id_paciente'), 'audiogram_adaptacoes', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_adaptacoes_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_adaptacoes_id_dispositivo'), 'audiogram_adaptacoes', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_adaptacoes_id_tenant'):
        op.create_index(op.f('ix_audiogram_adaptacoes_id_tenant'), 'audiogram_adaptacoes', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_ajustes_dispositivos ──
    if not _table_exists('audiogram_ajustes_dispositivos'):
        op.create_table(
            'audiogram_ajustes_dispositivos',
            sa.Column('id_ajuste', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_ajuste', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('ds_motivo', sa.Text(), nullable=True),
            sa.Column('ds_contexto', sa.Text(), nullable=True),
            sa.Column('ds_orelha', sa.String(length=2), nullable=True),
            sa.Column('ds_alteracao_realizada', sa.Text(), nullable=True),
            sa.Column('ds_resultado_observado', sa.Text(), nullable=True),
            sa.Column('ds_orientacao_fornecida', sa.Text(), nullable=True),
            sa.Column('dt_proximo_acompanhamento', sa.DateTime(timezone=True), nullable=True),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='REALIZADO'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_ajuste'),
        )
    if not _index_exists('ix_audiogram_ajustes_dispositivos_id_ajuste'):
        op.create_index(op.f('ix_audiogram_ajustes_dispositivos_id_ajuste'), 'audiogram_ajustes_dispositivos', ['id_ajuste'], unique=False)
    if not _index_exists('ix_audiogram_ajustes_dispositivos_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_ajustes_dispositivos_id_dispositivo'), 'audiogram_ajustes_dispositivos', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_ajustes_dispositivos_id_paciente'):
        op.create_index(op.f('ix_audiogram_ajustes_dispositivos_id_paciente'), 'audiogram_ajustes_dispositivos', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_ajustes_dispositivos_id_tenant'):
        op.create_index(op.f('ix_audiogram_ajustes_dispositivos_id_tenant'), 'audiogram_ajustes_dispositivos', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_devolucoes_dispositivos ──
    if not _table_exists('audiogram_devolucoes_dispositivos'):
        op.create_table(
            'audiogram_devolucoes_dispositivos',
            sa.Column('id_devolucao', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_devolucao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('ds_motivo', sa.Text(), nullable=True),
            sa.Column('ds_pessoa_recebeu', sa.String(length=200), nullable=True),
            sa.Column('ds_estado_dispositivo', sa.String(length=100), nullable=True),
            sa.Column('ds_condicao_observada', sa.Text(), nullable=True),
            sa.Column('ds_destino_registrado', sa.String(length=200), nullable=True),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='REGISTRADA'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_devolucao'),
        )
    if not _index_exists('ix_audiogram_devolucoes_dispositivos_id_devolucao'):
        op.create_index(op.f('ix_audiogram_devolucoes_dispositivos_id_devolucao'), 'audiogram_devolucoes_dispositivos', ['id_devolucao'], unique=False)
    if not _index_exists('ix_audiogram_devolucoes_dispositivos_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_devolucoes_dispositivos_id_dispositivo'), 'audiogram_devolucoes_dispositivos', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_devolucoes_dispositivos_id_paciente'):
        op.create_index(op.f('ix_audiogram_devolucoes_dispositivos_id_paciente'), 'audiogram_devolucoes_dispositivos', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_devolucoes_dispositivos_id_tenant'):
        op.create_index(op.f('ix_audiogram_devolucoes_dispositivos_id_tenant'), 'audiogram_devolucoes_dispositivos', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_acompanhamentos_subjetivos ──
    if not _table_exists('audiogram_acompanhamentos_subjetivos'):
        op.create_table(
            'audiogram_acompanhamentos_subjetivos',
            sa.Column('id_acompanhamento', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=True),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_acompanhamento', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('ds_tipo', sa.String(length=50), nullable=False),
            sa.Column('ds_resposta', sa.Text(), nullable=True),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='REGISTRADO'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_acompanhamento'),
        )
    if not _index_exists('ix_audiogram_acompanhamentos_subjetivos_id_acompanhamento'):
        op.create_index(op.f('ix_audiogram_acompanhamentos_subjetivos_id_acompanhamento'), 'audiogram_acompanhamentos_subjetivos', ['id_acompanhamento'], unique=False)
    if not _index_exists('ix_audiogram_acompanhamentos_subjetivos_id_paciente'):
        op.create_index(op.f('ix_audiogram_acompanhamentos_subjetivos_id_paciente'), 'audiogram_acompanhamentos_subjetivos', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_acompanhamentos_subjetivos_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_acompanhamentos_subjetivos_id_dispositivo'), 'audiogram_acompanhamentos_subjetivos', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_acompanhamentos_subjetivos_id_tenant'):
        op.create_index(op.f('ix_audiogram_acompanhamentos_subjetivos_id_tenant'), 'audiogram_acompanhamentos_subjetivos', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_questionarios ──
    if not _table_exists('audiogram_questionarios'):
        op.create_table(
            'audiogram_questionarios',
            sa.Column('id_questionario', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('nm_questionario', sa.String(length=200), nullable=False),
            sa.Column('ds_versao', sa.String(length=50), nullable=True),
            sa.Column('ds_escala', sa.Text(), nullable=True),
            sa.Column('ds_instrucoes', sa.Text(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_questionario'),
        )
    if not _index_exists('ix_audiogram_questionarios_id_questionario'):
        op.create_index(op.f('ix_audiogram_questionarios_id_questionario'), 'audiogram_questionarios', ['id_questionario'], unique=False)
    if not _index_exists('ix_audiogram_questionarios_id_tenant'):
        op.create_index(op.f('ix_audiogram_questionarios_id_tenant'), 'audiogram_questionarios', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_aplicacoes_questionario ──
    if not _table_exists('audiogram_aplicacoes_questionario'):
        op.create_table(
            'audiogram_aplicacoes_questionario',
            sa.Column('id_aplicacao', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=True),
            sa.Column('id_questionario', sa.Integer(), nullable=True),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_aplicacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='APLICADO'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_questionario'], ['audiogram_questionarios.id_questionario'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_aplicacao'),
        )
    if not _index_exists('ix_audiogram_aplicacoes_questionario_id_aplicacao'):
        op.create_index(op.f('ix_audiogram_aplicacoes_questionario_id_aplicacao'), 'audiogram_aplicacoes_questionario', ['id_aplicacao'], unique=False)
    if not _index_exists('ix_audiogram_aplicacoes_questionario_id_paciente'):
        op.create_index(op.f('ix_audiogram_aplicacoes_questionario_id_paciente'), 'audiogram_aplicacoes_questionario', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_aplicacoes_questionario_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_aplicacoes_questionario_id_dispositivo'), 'audiogram_aplicacoes_questionario', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_aplicacoes_questionario_id_questionario'):
        op.create_index(op.f('ix_audiogram_aplicacoes_questionario_id_questionario'), 'audiogram_aplicacoes_questionario', ['id_questionario'], unique=False)
    if not _index_exists('ix_audiogram_aplicacoes_questionario_id_tenant'):
        op.create_index(op.f('ix_audiogram_aplicacoes_questionario_id_tenant'), 'audiogram_aplicacoes_questionario', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_respostas_questionario ──
    if not _table_exists('audiogram_respostas_questionario'):
        op.create_table(
            'audiogram_respostas_questionario',
            sa.Column('id_resposta', sa.Integer(), nullable=False),
            sa.Column('id_aplicacao', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('ds_pergunta', sa.Text(), nullable=False),
            sa.Column('ds_resposta', sa.Text(), nullable=True),
            sa.Column('nr_valor_numerico', sa.Numeric(precision=5, scale=2), nullable=True),
            sa.Column('ds_observacao', sa.Text(), nullable=True),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_aplicacao'], ['audiogram_aplicacoes_questionario.id_aplicacao'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.PrimaryKeyConstraint('id_resposta'),
        )
    if not _index_exists('ix_audiogram_respostas_questionario_id_resposta'):
        op.create_index(op.f('ix_audiogram_respostas_questionario_id_resposta'), 'audiogram_respostas_questionario', ['id_resposta'], unique=False)
    if not _index_exists('ix_audiogram_respostas_questionario_id_aplicacao'):
        op.create_index(op.f('ix_audiogram_respostas_questionario_id_aplicacao'), 'audiogram_respostas_questionario', ['id_aplicacao'], unique=False)
    if not _index_exists('ix_audiogram_respostas_questionario_id_tenant'):
        op.create_index(op.f('ix_audiogram_respostas_questionario_id_tenant'), 'audiogram_respostas_questionario', ['id_tenant'], unique=False)

    # ── Tabela: audiogram_revisoes_acompanhamento ──
    if not _table_exists('audiogram_revisoes_acompanhamento'):
        op.create_table(
            'audiogram_revisoes_acompanhamento',
            sa.Column('id_revisao', sa.Integer(), nullable=False),
            sa.Column('id_tenant', sa.Integer(), nullable=False),
            sa.Column('id_paciente', sa.Integer(), nullable=False),
            sa.Column('id_dispositivo', sa.Integer(), nullable=True),
            sa.Column('id_usuario', sa.Integer(), nullable=False),
            sa.Column('dt_prevista', sa.DateTime(timezone=True), nullable=False),
            sa.Column('dt_realizada', sa.DateTime(timezone=True), nullable=True),
            sa.Column('ds_motivo', sa.Text(), nullable=True),
            sa.Column('ds_origem_solicitacao', sa.String(length=100), nullable=True),
            sa.Column('ds_status', sa.String(length=30), nullable=False, server_default='AGENDADA'),
            sa.Column('ds_observacoes', sa.Text(), nullable=True),
            sa.Column('ds_registro_correspondente', sa.String(length=200), nullable=True),
            sa.Column('fl_ativo', sa.Integer(), nullable=False, server_default='1'),
            sa.Column('dt_criacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.Column('dt_atualizacao', sa.DateTime(timezone=True), server_default=sa.text('(CURRENT_TIMESTAMP)'), nullable=False),
            sa.ForeignKeyConstraint(['id_dispositivo'], ['audiogram_dispositivos_auditivos.id_dispositivo'], ),
            sa.ForeignKeyConstraint(['id_paciente'], ['audiogram_pacientes.id_paciente'], ),
            sa.ForeignKeyConstraint(['id_tenant'], ['audiogram_tenants.id_tenant'], ),
            sa.ForeignKeyConstraint(['id_usuario'], ['audiogram_usuarios.id_usuario'], ),
            sa.PrimaryKeyConstraint('id_revisao'),
        )
    if not _index_exists('ix_audiogram_revisoes_acompanhamento_id_revisao'):
        op.create_index(op.f('ix_audiogram_revisoes_acompanhamento_id_revisao'), 'audiogram_revisoes_acompanhamento', ['id_revisao'], unique=False)
    if not _index_exists('ix_audiogram_revisoes_acompanhamento_id_paciente'):
        op.create_index(op.f('ix_audiogram_revisoes_acompanhamento_id_paciente'), 'audiogram_revisoes_acompanhamento', ['id_paciente'], unique=False)
    if not _index_exists('ix_audiogram_revisoes_acompanhamento_id_dispositivo'):
        op.create_index(op.f('ix_audiogram_revisoes_acompanhamento_id_dispositivo'), 'audiogram_revisoes_acompanhamento', ['id_dispositivo'], unique=False)
    if not _index_exists('ix_audiogram_revisoes_acompanhamento_id_tenant'):
        op.create_index(op.f('ix_audiogram_revisoes_acompanhamento_id_tenant'), 'audiogram_revisoes_acompanhamento', ['id_tenant'], unique=False)

    # ── Altera enum TipoEventoTimeline para incluir novos valores (SQLite) ──
    if is_sqlite:
        # Verifica se os novos valores já estão na CHECK constraint
        res = conn.execute(
            sa.text("SELECT sql FROM sqlite_master WHERE type='table' AND name='audiogram_timeline_eventos'")
        )
        row = res.fetchone()
        if row and 'IMITANCIOMETRIA' not in (row[0] or ''):
            # SQLite: recreate table with new enum values
            op.execute("""
                CREATE TABLE audiogram_timeline_eventos_new (
                    id_evento INTEGER NOT NULL PRIMARY KEY,
                    id_tenant INTEGER NOT NULL,
                    id_paciente INTEGER NOT NULL,
                    id_usuario INTEGER NOT NULL,
                    dt_evento DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                    ds_tipo VARCHAR(40) NOT NULL CHECK (ds_tipo IN ('EXAME', 'LAUDO', 'QUEIXA', 'RETORNO', 'ENCAMINHAMENTO', 'PLANO', 'TRIAGEM', 'IMITANCIOMETRIA', 'DISPOSITIVO', 'ADAPTACAO', 'ENTREGA', 'AJUSTE', 'DEVOLUCAO', 'ACOMPANHAMENTO_SUBJETIVO', 'QUESTIONARIO', 'REVISAO')),
                    id_referencia INTEGER,
                    ds_resumo VARCHAR(500),
                    ds_detalhes TEXT,
                    fl_ativo INTEGER NOT NULL DEFAULT 1,
                    dt_criacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                    FOREIGN KEY(id_tenant) REFERENCES audiogram_tenants (id_tenant),
                    FOREIGN KEY(id_paciente) REFERENCES audiogram_pacientes (id_paciente),
                    FOREIGN KEY(id_usuario) REFERENCES audiogram_usuarios (id_usuario)
                )
            """)
            op.execute("""
                INSERT INTO audiogram_timeline_eventos_new
                (id_evento, id_tenant, id_paciente, id_usuario, ds_tipo, id_referencia, dt_evento, ds_resumo, ds_detalhes, fl_ativo, dt_criacao)
                SELECT id_evento, id_tenant, id_paciente, id_usuario, ds_tipo, id_referencia, dt_evento, ds_resumo, ds_detalhes, fl_ativo, dt_criacao FROM audiogram_timeline_eventos
            """)
            op.drop_table('audiogram_timeline_eventos')
            op.rename_table('audiogram_timeline_eventos_new', 'audiogram_timeline_eventos')
    else:
        # PostgreSQL: ALTER TYPE para adicionar novos valores ao enum
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'DISPOSITIVO'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'ADAPTACAO'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'ENTREGA'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'AJUSTE'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'DEVOLUCAO'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'ACOMPANHAMENTO_SUBJETIVO'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'QUESTIONARIO'")
        op.execute("ALTER TYPE tipoeventotimeline ADD VALUE IF NOT EXISTS 'REVISAO'")


def downgrade() -> None:
    # Remove índices e tabelas na ordem inversa (apenas se existirem)
    conn = op.get_bind()
    is_sqlite = conn.dialect.name == 'sqlite'

    tables_in_reverse = [
        'audiogram_revisoes_acompanhamento',
        'audiogram_respostas_questionario',
        'audiogram_aplicacoes_questionario',
        'audiogram_questionarios',
        'audiogram_acompanhamentos_subjetivos',
        'audiogram_devolucoes_dispositivos',
        'audiogram_ajustes_dispositivos',
        'audiogram_adaptacoes',
        'audiogram_dispositivo_historico_status',
        'audiogram_dispositivos_auditivos',
    ]

    for table_name in tables_in_reverse:
        if _table_exists(table_name):
            # Drop indexes first
            inspector = __import__('sqlalchemy', fromlist=['inspect']).inspect(conn)
            for idx in inspector.get_indexes(table_name):
                idx_name = idx['name']
                try:
                    op.drop_index(idx_name, table_name=table_name)
                except Exception:
                    pass
            op.drop_table(table_name)

    # Restaura enum Timeline (SQLite)
    if is_sqlite:
        res = conn.execute(
            sa.text("SELECT sql FROM sqlite_master WHERE type='table' AND name='audiogram_timeline_eventos'")
        )
        row = res.fetchone()
        if row and 'IMITANCIOMETRIA' in (row[0] or ''):
            op.execute("""
                CREATE TABLE audiogram_timeline_eventos_old (
                    id_evento INTEGER NOT NULL PRIMARY KEY,
                    id_tenant INTEGER NOT NULL,
                    id_paciente INTEGER NOT NULL,
                    id_usuario INTEGER NOT NULL,
                    dt_evento DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                    ds_tipo VARCHAR(20) NOT NULL CHECK (ds_tipo IN ('EXAME', 'LAUDO', 'QUEIXA', 'RETORNO', 'ENCAMINHAMENTO', 'PLANO', 'TRIAGEM', 'IMITANCIOMETRIA')),
                    id_referencia INTEGER,
                    ds_resumo VARCHAR(500),
                    ds_detalhes TEXT,
                    fl_ativo INTEGER NOT NULL DEFAULT 1,
                    dt_criacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                    FOREIGN KEY(id_tenant) REFERENCES audiogram_tenants (id_tenant),
                    FOREIGN KEY(id_paciente) REFERENCES audiogram_pacientes (id_paciente),
                    FOREIGN KEY(id_usuario) REFERENCES audiogram_usuarios (id_usuario)
                )
            """)
            op.execute("""
                INSERT INTO audiogram_timeline_eventos_old
                (id_evento, id_tenant, id_paciente, id_usuario, ds_tipo, id_referencia, dt_evento, ds_resumo, ds_detalhes, fl_ativo, dt_criacao)
                SELECT id_evento, id_tenant, id_paciente, id_usuario, ds_tipo, id_referencia, dt_evento, ds_resumo, ds_detalhes, fl_ativo, dt_criacao FROM audiogram_timeline_eventos
            """)
            op.drop_table('audiogram_timeline_eventos')
            op.rename_table('audiogram_timeline_eventos_old', 'audiogram_timeline_eventos')
