"""aumentar ds_lateralidade para String(10) em dispositivos

Revision ID: 5bc0a5f4eb31
Revises: fase3_reabilitacao_aparelhos
Create Date: 2026-12-09 19:40:18.840117
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '5bc0a5f4eb31'
down_revision: Union[str, None] = 'fase3_reabilitacao_aparelhos'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    conn = op.get_bind()
    if conn.dialect.name == 'postgresql':
        # PostgreSQL: ALTER COLUMN para aumentar o tamanho (idempotente se ja for VARCHAR(10))
        op.alter_column('audiogram_dispositivos_auditivos', 'ds_lateralidade',
                   existing_type=sa.String(length=2),
                   type_=sa.String(length=10),
                   existing_nullable=True)
    elif conn.dialect.name == 'sqlite':
        # SQLite: recriar tabela com coluna mais larga
        op.execute("""
            CREATE TABLE audiogram_dispositivos_auditivos_new (
                id_dispositivo INTEGER NOT NULL PRIMARY KEY,
                id_tenant INTEGER NOT NULL,
                id_paciente INTEGER NOT NULL,
                id_usuario INTEGER NOT NULL,
                ds_fabricante VARCHAR(100),
                ds_modelo VARCHAR(100),
                ds_tipo VARCHAR(50),
                ds_lateralidade VARCHAR(10),
                ds_numero_serie VARCHAR(100),
                ds_identificador_interno VARCHAR(100),
                ds_estilo_tecnologia VARCHAR(50),
                ds_canal_configuracao VARCHAR(50),
                dt_prescricao DATETIME,
                dt_entrega DATETIME,
                dt_inicio_uso DATETIME,
                ds_status VARCHAR(50) NOT NULL DEFAULT 'PRESCRITO',
                ds_observacoes TEXT,
                ds_tipo_origem VARCHAR(30),
                id_origem INTEGER,
                fl_ativo INTEGER NOT NULL DEFAULT 1,
                dt_criacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                dt_atualizacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                FOREIGN KEY(id_tenant) REFERENCES audiogram_tenants (id_tenant),
                FOREIGN KEY(id_paciente) REFERENCES audiogram_pacientes (id_paciente),
                FOREIGN KEY(id_usuario) REFERENCES audiogram_usuarios (id_usuario)
            )
        """)
        op.execute("""
            INSERT INTO audiogram_dispositivos_auditivos_new
            SELECT id_dispositivo, id_tenant, id_paciente, id_usuario, ds_fabricante, ds_modelo,
                   ds_tipo, ds_lateralidade, ds_numero_serie, ds_identificador_interno,
                   ds_estilo_tecnologia, ds_canal_configuracao, dt_prescricao, dt_entrega,
                   dt_inicio_uso, ds_status, ds_observacoes, ds_tipo_origem, id_origem,
                   fl_ativo, dt_criacao, dt_atualizacao
            FROM audiogram_dispositivos_auditivos
        """)
        op.drop_table('audiogram_dispositivos_auditivos')
        op.rename_table('audiogram_dispositivos_auditivos_new', 'audiogram_dispositivos_auditivos')


def downgrade() -> None:
    conn = op.get_bind()
    if conn.dialect.name == 'postgresql':
        op.alter_column('audiogram_dispositivos_auditivos', 'ds_lateralidade',
                   existing_type=sa.String(length=10),
                   type_=sa.String(length=2),
                   existing_nullable=True)
    elif conn.dialect.name == 'sqlite':
        op.execute("""
            CREATE TABLE audiogram_dispositivos_auditivos_new (
                id_dispositivo INTEGER NOT NULL PRIMARY KEY,
                id_tenant INTEGER NOT NULL,
                id_paciente INTEGER NOT NULL,
                id_usuario INTEGER NOT NULL,
                ds_fabricante VARCHAR(100),
                ds_modelo VARCHAR(100),
                ds_tipo VARCHAR(50),
                ds_lateralidade VARCHAR(2),
                ds_numero_serie VARCHAR(100),
                ds_identificador_interno VARCHAR(100),
                ds_estilo_tecnologia VARCHAR(50),
                ds_canal_configuracao VARCHAR(50),
                dt_prescricao DATETIME,
                dt_entrega DATETIME,
                dt_inicio_uso DATETIME,
                ds_status VARCHAR(50) NOT NULL DEFAULT 'PRESCRITO',
                ds_observacoes TEXT,
                ds_tipo_origem VARCHAR(30),
                id_origem INTEGER,
                fl_ativo INTEGER NOT NULL DEFAULT 1,
                dt_criacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                dt_atualizacao DATETIME NOT NULL DEFAULT (CURRENT_TIMESTAMP),
                FOREIGN KEY(id_tenant) REFERENCES audiogram_tenants (id_tenant),
                FOREIGN KEY(id_paciente) REFERENCES audiogram_pacientes (id_paciente),
                FOREIGN KEY(id_usuario) REFERENCES audiogram_usuarios (id_usuario)
            )
        """)
        op.execute("""
            INSERT INTO audiogram_dispositivos_auditivos_new
            SELECT id_dispositivo, id_tenant, id_paciente, id_usuario, ds_fabricante, ds_modelo,
                   ds_tipo, ds_lateralidade, ds_numero_serie, ds_identificador_interno,
                   ds_estilo_tecnologia, ds_canal_configuracao, dt_prescricao, dt_entrega,
                   dt_inicio_uso, ds_status, ds_observacoes, ds_tipo_origem, id_origem,
                   fl_ativo, dt_criacao, dt_atualizacao
            FROM audiogram_dispositivos_auditivos
        """)
        op.drop_table('audiogram_dispositivos_auditivos')
        op.rename_table('audiogram_dispositivos_auditivos_new', 'audiogram_dispositivos_auditivos')
