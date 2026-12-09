# app/db/models.py
from sqlalchemy import Column, Integer, String, DateTime, Numeric, ForeignKey, LargeBinary, Date, Text, Boolean, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base
import enum


class TipoEventoTimeline(str, enum.Enum):
    EXAME = "EXAME"
    LAUDO = "LAUDO"
    QUEIXA = "QUEIXA"
    RETORNO = "RETORNO"
    ENCAMINHAMENTO = "ENCAMINHAMENTO"
    PLANO = "PLANO"
    TRIAGEM = "TRIAGEM"
    IMITANCIOMETRIA = "IMITANCIOMETRIA"


class Tenant(Base):
    """Clínica / inquilino do white-label. Isola dados e branding por tenant."""
    __tablename__ = "audiogram_tenants"

    id_tenant = Column("id_tenant", Integer, primary_key=True, index=True)
    slug = Column("slug", String(60), unique=True, nullable=False, index=True)
    nm_razao_social = Column("nm_razao_social", String(200), nullable=False)
    nm_fantasia = Column("nm_fantasia", String(200), nullable=True)
    ds_cnpj = Column("ds_cnpj", String(20), nullable=True)
    ds_email = Column("ds_email", String(200), nullable=True)
    ds_telefone = Column("ds_telefone", String(30), nullable=True)
    ds_endereco = Column("ds_endereco", String(300), nullable=True)
    ds_logo_url = Column("ds_logo_url", String(500), nullable=True)
    ds_cor_primaria = Column("ds_cor_primaria", String(20), nullable=False, default="#667eea")
    ds_cor_secundaria = Column("ds_cor_secundaria", String(20), nullable=False, default="#764ba2")
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)

    usuarios = relationship("User", back_populates="tenant", lazy="joined")
    exames = relationship("Exame", back_populates="tenant")
    pacientes = relationship("Paciente", back_populates="tenant")

    def __repr__(self):
        return f"<Tenant slug={self.slug} nome={self.nm_fantasia or self.nm_razao_social}>"


class Perfil(Base):
    """Perfis de acesso do sistema."""
    __tablename__ = "audiogram_perfis"

    id_perfil = Column("id_perfil", Integer, primary_key=True)
    ds_perfil = Column("ds_perfil", String(20), nullable=False)
    ds_descricao = Column("ds_descricao", String(200))

    def __repr__(self):
        return f"<Perfil {self.ds_perfil}>"


class User(Base):
    __tablename__ = "audiogram_usuarios"

    id_usuario = Column("id_usuario", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    nm_login = Column("nm_login", String(50), unique=True, nullable=False)
    nm_usuario = Column("nm_usuario", String(200), nullable=False)
    ds_email = Column("ds_email", String(200), unique=True, nullable=False)
    ds_senha_hash = Column("ds_senha_hash", String(255), nullable=False)
    nr_conselho = Column("nr_conselho", String(20))
    ds_especialidade = Column("ds_especialidade", String(100))
    ds_perfil = Column("ds_perfil", String(20), default="OPERADOR", nullable=False)
    id_perfil = Column("id_perfil", Integer, ForeignKey("audiogram_perfis.id_perfil"), nullable=True)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_ultimo_acesso = Column("dt_ultimo_acesso", DateTime(timezone=True))
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    fl_troca_senha = Column("fl_troca_senha", Integer, default=0, nullable=False)
    fl_email_verificado = Column("fl_email_verificado", Integer, default=0, nullable=False)
    ds_email_token = Column("ds_email_token", String(64), nullable=True)

    perfil = relationship("Perfil", lazy="joined", foreign_keys=[id_perfil])
    tenant = relationship("Tenant", back_populates="usuarios", lazy="joined")

    @property
    def perfil_nome(self) -> str:
        if self.perfil:
            return self.perfil.ds_perfil
        return self.ds_perfil or "OPERADOR"

    def __repr__(self):
        return f"<User login={self.nm_login} profile={self.perfil_nome} tenant={self.tenant.slug if self.tenant else None}>"


class Exame(Base):
    __tablename__ = "audiogram_exames"

    id_exame = Column("id_exame", Integer, primary_key=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    nm_paciente = Column("nm_paciente", String(200), nullable=True)
    dt_nascimento_paciente = Column("dt_nascimento_paciente", Date, nullable=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False, index=True)
    id_atendimento = Column("id_atendimento", Integer, nullable=True)
    id_equipamento = Column("id_equipamento", Integer, nullable=True)
    ds_tipo = Column("ds_tipo", String(30), nullable=False)
    ds_queixa_principal = Column("ds_queixa_principal", String(1000), nullable=True)
    fl_cae_od_obstruido = Column("fl_cae_od_obstruido", Integer, default=0)
    fl_cae_oe_obstruido = Column("fl_cae_oe_obstruido", Integer, default=0)
    dt_exame = Column("dt_exame", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_status = Column("ds_status", String(20), default="RASCUNHO", nullable=False)
    ds_observacoes = Column("ds_observacoes", String(2000), nullable=True)
    ds_dados = Column("ds_dados", Text, nullable=True)

    resultado_audio = relationship("ResultadoAudio", back_populates="exame", uselist=False)
    laudos = relationship("Laudo", back_populates="exame")
    tenant = relationship("Tenant", back_populates="exames")
    usuario = relationship("User", backref="exames")
    paciente = relationship("Paciente", back_populates="exames", foreign_keys=[id_paciente])

    def __repr__(self):
        return f"<Exame id={self.id_exame} tipo={self.ds_tipo} status={self.ds_status}>"


class ResultadoAudio(Base):
    __tablename__ = "audiogram_resultados_audio"

    id_resultado = Column("id_resultado", Integer, primary_key=True)
    id_exame = Column("id_exame", Integer, ForeignKey("audiogram_exames.id_exame"), nullable=False, unique=True)

    # Via aérea OD
    od_va_250 = Column("od_va_250", Numeric(5, 1))
    od_va_500 = Column("od_va_500", Numeric(5, 1))
    od_va_750 = Column("od_va_750", Numeric(5, 1))
    od_va_1000 = Column("od_va_1000", Numeric(5, 1))
    od_va_1500 = Column("od_va_1500", Numeric(5, 1))
    od_va_2000 = Column("od_va_2000", Numeric(5, 1))
    od_va_3000 = Column("od_va_3000", Numeric(5, 1))
    od_va_4000 = Column("od_va_4000", Numeric(5, 1))
    od_va_6000 = Column("od_va_6000", Numeric(5, 1))
    od_va_8000 = Column("od_va_8000", Numeric(5, 1))

    # Via óssea OD
    od_vo_500 = Column("od_vo_500", Numeric(5, 1))
    od_vo_1000 = Column("od_vo_1000", Numeric(5, 1))
    od_vo_2000 = Column("od_vo_2000", Numeric(5, 1))
    od_vo_3000 = Column("od_vo_3000", Numeric(5, 1))
    od_vo_4000 = Column("od_vo_4000", Numeric(5, 1))

    # Via aérea OE
    oe_va_250 = Column("oe_va_250", Numeric(5, 1))
    oe_va_500 = Column("oe_va_500", Numeric(5, 1))
    oe_va_750 = Column("oe_va_750", Numeric(5, 1))
    oe_va_1000 = Column("oe_va_1000", Numeric(5, 1))
    oe_va_1500 = Column("oe_va_1500", Numeric(5, 1))
    oe_va_2000 = Column("oe_va_2000", Numeric(5, 1))
    oe_va_3000 = Column("oe_va_3000", Numeric(5, 1))
    oe_va_4000 = Column("oe_va_4000", Numeric(5, 1))
    oe_va_6000 = Column("oe_va_6000", Numeric(5, 1))
    oe_va_8000 = Column("oe_va_8000", Numeric(5, 1))

    # Via óssea OE
    oe_vo_500 = Column("oe_vo_500", Numeric(5, 1))
    oe_vo_1000 = Column("oe_vo_1000", Numeric(5, 1))
    oe_vo_2000 = Column("oe_vo_2000", Numeric(5, 1))
    oe_vo_3000 = Column("oe_vo_3000", Numeric(5, 1))
    oe_vo_4000 = Column("oe_vo_4000", Numeric(5, 1))

    # Logoaudiometria
    od_lrf = Column("od_lrf", Numeric(5, 1))
    od_iprf_mon = Column("od_iprf_mon", Numeric(5, 1))
    od_iprf_int = Column("od_iprf_int", Numeric(5, 1))
    od_iprf_dis = Column("od_iprf_dis", Numeric(5, 1))
    od_iprf_dis_db = Column("od_iprf_dis_db", Numeric(5, 1))
    od_iprf_tri = Column("od_iprf_tri", Numeric(5, 1))
    od_iprf_tri_db = Column("od_iprf_tri_db", Numeric(5, 1))
    od_sdt = Column("od_sdt", Numeric(5, 1))

    oe_lrf = Column("oe_lrf", Numeric(5, 1))
    oe_iprf_mon = Column("oe_iprf_mon", Numeric(5, 1))
    oe_iprf_int = Column("oe_iprf_int", Numeric(5, 1))
    oe_iprf_dis = Column("oe_iprf_dis", Numeric(5, 1))
    oe_iprf_dis_db = Column("oe_iprf_dis_db", Numeric(5, 1))
    oe_iprf_tri = Column("oe_iprf_tri", Numeric(5, 1))
    oe_iprf_tri_db = Column("oe_iprf_tri_db", Numeric(5, 1))
    oe_sdt = Column("oe_sdt", Numeric(5, 1))

    # Mascaramento
    od_mask_va = Column("od_mask_va", Numeric(5, 1))
    od_mask_vo = Column("od_mask_vo", Numeric(5, 1))
    od_mask_lrf = Column("od_mask_lrf", Numeric(5, 1))
    od_mask_iprf = Column("od_mask_iprf", Numeric(5, 1))
    oe_mask_va = Column("oe_mask_va", Numeric(5, 1))
    oe_mask_vo = Column("oe_mask_vo", Numeric(5, 1))
    oe_mask_lrf = Column("oe_mask_lrf", Numeric(5, 1))
    oe_mask_iprf = Column("oe_mask_iprf", Numeric(5, 1))

    # Sem resposta por frequência (NR) — VA OD
    od_va_250_nr = Column("od_va_250_nr", Integer, default=0)
    od_va_500_nr = Column("od_va_500_nr", Integer, default=0)
    od_va_750_nr = Column("od_va_750_nr", Integer, default=0)
    od_va_1000_nr = Column("od_va_1000_nr", Integer, default=0)
    od_va_1500_nr = Column("od_va_1500_nr", Integer, default=0)
    od_va_2000_nr = Column("od_va_2000_nr", Integer, default=0)
    od_va_3000_nr = Column("od_va_3000_nr", Integer, default=0)
    od_va_4000_nr = Column("od_va_4000_nr", Integer, default=0)
    od_va_6000_nr = Column("od_va_6000_nr", Integer, default=0)
    od_va_8000_nr = Column("od_va_8000_nr", Integer, default=0)
    # VO OD
    od_vo_500_nr = Column("od_vo_500_nr", Integer, default=0)
    od_vo_1000_nr = Column("od_vo_1000_nr", Integer, default=0)
    od_vo_2000_nr = Column("od_vo_2000_nr", Integer, default=0)
    od_vo_3000_nr = Column("od_vo_3000_nr", Integer, default=0)
    od_vo_4000_nr = Column("od_vo_4000_nr", Integer, default=0)
    # VA OE
    oe_va_250_nr = Column("oe_va_250_nr", Integer, default=0)
    oe_va_500_nr = Column("oe_va_500_nr", Integer, default=0)
    oe_va_750_nr = Column("oe_va_750_nr", Integer, default=0)
    oe_va_1000_nr = Column("oe_va_1000_nr", Integer, default=0)
    oe_va_1500_nr = Column("oe_va_1500_nr", Integer, default=0)
    oe_va_2000_nr = Column("oe_va_2000_nr", Integer, default=0)
    oe_va_3000_nr = Column("oe_va_3000_nr", Integer, default=0)
    oe_va_4000_nr = Column("oe_va_4000_nr", Integer, default=0)
    oe_va_6000_nr = Column("oe_va_6000_nr", Integer, default=0)
    oe_va_8000_nr = Column("oe_va_8000_nr", Integer, default=0)
    # VO OE
    oe_vo_500_nr = Column("oe_vo_500_nr", Integer, default=0)
    oe_vo_1000_nr = Column("oe_vo_1000_nr", Integer, default=0)
    oe_vo_2000_nr = Column("oe_vo_2000_nr", Integer, default=0)
    oe_vo_3000_nr = Column("oe_vo_3000_nr", Integer, default=0)
    oe_vo_4000_nr = Column("oe_vo_4000_nr", Integer, default=0)

    # Classificação
    nr_media_od = Column("nr_media_od", Numeric(5, 1))
    nr_media_oe = Column("nr_media_oe", Numeric(5, 1))
    ds_class_od = Column("ds_class_od", String(50))
    ds_class_oe = Column("ds_class_oe", String(50))
    ds_tipo_od = Column("ds_tipo_od", String(30))
    ds_tipo_oe = Column("ds_tipo_oe", String(30))
    ds_conclusao = Column("ds_conclusao", String(2000))

    exame = relationship("Exame", back_populates="resultado_audio")


class Laudo(Base):
    __tablename__ = "audiogram_laudos"

    id_laudo = Column("id_laudo", Integer, primary_key=True)
    id_exame = Column("id_exame", Integer, ForeignKey("audiogram_exames.id_exame"), nullable=False)
    id_usuario_gerou = Column("id_usuario_gerou", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    nm_arquivo = Column("nm_arquivo", String(255), nullable=False)
    ds_caminho = Column("ds_caminho", String(500))
    bl_pdf = Column("bl_pdf", LargeBinary)
    nr_tamanho_bytes = Column("nr_tamanho_bytes", Integer)
    ds_hash_sha256 = Column("ds_hash_sha256", String(64))
    dt_geracao = Column("dt_geracao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_status = Column("ds_status", String(20), default="ATIVO", nullable=False)

    exame = relationship("Exame", back_populates="laudos")


class AuditLog(Base):
    """Logs de Auditoria Médica (LGPD) — Enterprise (feature `audit_log`)."""
    __tablename__ = "audiogram_audit_logs"

    id_audit = Column("id_audit", Integer, primary_key=True)
    id_tenant = Column("id_tenant", Integer, nullable=True, index=True)
    id_exame = Column("id_exame", Integer, nullable=True, index=True)
    id_usuario = Column("id_usuario", Integer, nullable=True)
    ds_acao = Column("ds_acao", String(40), nullable=False)  # CREATE/UPDATE/FINALIZE/EXPORT
    ds_detalhes = Column("ds_detalhes", String(1000), nullable=True)
    ds_ip = Column("ds_ip", String(64), nullable=True)
    dt_evento = Column("dt_evento", DateTime(timezone=True), server_default=func.now(), nullable=False)


class Paciente(Base):
    """Paciente da clínica — isolado por tenant."""
    __tablename__ = "audiogram_pacientes"

    id_paciente = Column("id_paciente", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    nm_paciente = Column("nm_paciente", String(200), nullable=False)
    dt_nascimento = Column("dt_nascimento", Date, nullable=True)
    ds_sexo = Column("ds_sexo", String(1), nullable=True)  # M/F/O
    ds_documento = Column("ds_documento", String(30), nullable=True, index=True)  # CPF/CNS
    ds_email = Column("ds_email", String(200), nullable=True)
    ds_telefone = Column("ds_telefone", String(30), nullable=True)
    ds_endereco = Column("ds_endereco", String(300), nullable=True)
    ds_observacoes = Column("ds_observacoes", String(2000), nullable=True)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relacionamentos
    tenant = relationship("Tenant", back_populates="pacientes")
    exames = relationship("Exame", back_populates="paciente")
    queixas = relationship("Queixa", back_populates="paciente")
    retornos = relationship("Retorno", back_populates="paciente")
    encaminhamentos = relationship("Encaminhamento", back_populates="paciente")
    planos = relationship("PlanoAcompanhamento", back_populates="paciente")
    triagens = relationship("TriagemAuditiva", back_populates="paciente")
    imitanciometrias = relationship("Imitanciometria", back_populates="paciente")
    timeline_eventos = relationship("TimelineEvento", back_populates="paciente")

    def __repr__(self):
        return f"<Paciente id={self.id_paciente} nome={self.nm_paciente}>"


class Queixa(Base):
    """Queixa/registro clínico audiológico do paciente."""
    __tablename__ = "audiogram_queixas"

    id_queixa = Column("id_queixa", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_queixa = Column("dt_queixa", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_queixa = Column("ds_queixa", Text, nullable=False)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="queixas")
    usuario = relationship("User")

    def __repr__(self):
        return f"<Queixa id={self.id_queixa} paciente={self.id_paciente}>"


class Retorno(Base):
    """Retorno/acompanhamento do paciente."""
    __tablename__ = "audiogram_retornos"

    id_retorno = Column("id_retorno", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_retorno = Column("dt_retorno", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_retorno = Column("ds_retorno", Text, nullable=False)
    id_exame_origem = Column("id_exame_origem", Integer, ForeignKey("audiogram_exames.id_exame"), nullable=True)  # Exame que originou o retorno
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="retornos")
    usuario = relationship("User")
    exame_origem = relationship("Exame")

    def __repr__(self):
        return f"<Retorno id={self.id_retorno} paciente={self.id_paciente}>"


class Encaminhamento(Base):
    """Encaminhamento do paciente para outro profissional/serviço."""
    __tablename__ = "audiogram_encaminhamentos"

    id_encaminhamento = Column("id_encaminhamento", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_encaminhamento = Column("dt_encaminhamento", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_destino = Column("ds_destino", String(200), nullable=False)  # Para onde/para quem
    ds_motivo = Column("ds_motivo", Text, nullable=True)
    ds_status = Column("ds_status", String(20), default="PENDENTE", nullable=False)  # PENDENTE, AGENDADO, REALIZADO, CANCELADO, RECUSADO
    ds_prioridade = Column("ds_prioridade", String(20), default="NORMAL", nullable=False)  # BAIXA, NORMAL, ALTA, URGENTE
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    dt_resolucao = Column("dt_resolucao", DateTime(timezone=True), nullable=True)
    # Origem do encaminhamento (validação de mesmo paciente/tenant)
    ds_tipo_origem = Column("ds_tipo_origem", String(30), nullable=True)  # TRIAGEM, IMITANCIOMETRIA, EXAME, QUEIXA, RETORNO, PLANO
    id_origem = Column("id_origem", Integer, nullable=True)  # ID do registro de origem

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="encaminhamentos")
    usuario = relationship("User")
    historico = relationship("HistoricoEncaminhamento", back_populates="encaminhamento", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Encaminhamento id={self.id_encaminhamento} paciente={self.id_paciente} status={self.ds_status}>"


class PlanoAcompanhamento(Base):
    """Plano de acompanhamento do paciente."""
    __tablename__ = "audiogram_planos_acompanhamento"

    id_plano = Column("id_plano", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_plano = Column("dt_plano", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_plano = Column("ds_plano", Text, nullable=False)
    ds_status = Column("ds_status", String(20), default="EM_ANDAMENTO", nullable=False)  # EM_ANDAMENTO, CONCLUIDO, CANCELADO
    dt_proximo_retorno = Column("dt_proximo_retorno", Date, nullable=True)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="planos")
    usuario = relationship("User")

    def __repr__(self):
        return f"<PlanoAcompanhamento id={self.id_plano} paciente={self.id_paciente}>"


class TipoTriagem(str, enum.Enum):
    EMISSOES_OTOACUSTICAS = "EMISSOES_OTOACUSTICAS"
    REFLEXO_COCLEO_PALPEBRAL = "REFLEXO_COCLEO_PALPEBRAL"
    COMPORTAMENTO_AUDITIVO_INFANTIL = "COMPORTAMENTO_AUDITIVO_INFANTIL"
    REPETICAO_PALAVRAS = "REPETICAO_PALAVRAS"
    TRIAGEM_CLINICA_MANUAL = "TRIAGEM_CLINICA_MANUAL"
    OUTRO = "OUTRO"


class StatusTriagem(str, enum.Enum):
    RASCUNHO = "RASCUNHO"
    FINALIZADA = "FINALIZADA"
    CORRIGIDA = "CORRIGIDA"
    ARQUIVADA = "ARQUIVADA"


class TriagemAuditiva(Base):
    """Triagem auditiva do paciente."""
    __tablename__ = "audiogram_triagens_auditivas"

    id_triagem = Column("id_triagem", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_triagem = Column("dt_triagem", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_tipo = Column("ds_tipo", SQLEnum(TipoTriagem), nullable=False)  # tipo de triagem
    ds_motivo = Column("ds_motivo", String(500), nullable=True)  # motivo/contexto
    ds_procedimento = Column("ds_procedimento", String(200), nullable=True)  # método/procedimento utilizado
    id_equipamento = Column("id_equipamento", Integer, nullable=True)  # equipamento utilizado
    ds_resultado = Column("ds_resultado", Text, nullable=True)  # resultados registrados
    ds_resultado_global = Column("ds_resultado_global", String(100), nullable=True)  # resultado global escolhido pelo profissional
    ds_observacoes = Column("ds_observacoes", Text, nullable=True)
    ds_status = Column("ds_status", SQLEnum(StatusTriagem), default=StatusTriagem.RASCUNHO, nullable=False)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    # Referências opcionais
    id_exame_relacionado = Column("id_exame_relacionado", Integer, ForeignKey("audiogram_exames.id_exame"), nullable=True)
    id_encaminhamento_gerado = Column("id_encaminhamento_gerado", Integer, ForeignKey("audiogram_encaminhamentos.id_encaminhamento"), nullable=True)
    # Correção
    id_triagem_original = Column("id_triagem_original", Integer, ForeignKey("audiogram_triagens_auditivas.id_triagem"), nullable=True)
    ds_motivo_correcao = Column("ds_motivo_correcao", Text, nullable=True)

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="triagens")
    usuario = relationship("User")
    exame_relacionado = relationship("Exame", foreign_keys=[id_exame_relacionado])
    encaminhamento_gerado = relationship("Encaminhamento", foreign_keys=[id_encaminhamento_gerado])
    triagem_original = relationship("TriagemAuditiva", remote_side=[id_triagem], foreign_keys=[id_triagem_original])

    def __repr__(self):
        return f"<TriagemAuditiva id={self.id_triagem} paciente={self.id_paciente} tipo={self.ds_tipo} status={self.ds_status}>"


class TipoImitanciometria(str, enum.Enum):
    TIMPANOMETRIA = "TIMPANOMETRIA"
    REFLEXOS_ACUSTICOS = "REFLEXOS_ACUSTICOS"


class EstadoMedida(str, enum.Enum):
    REALIZADO = "REALIZADO"
    NAO_REALIZADO = "NAO_REALIZADO"
    IMPEDIDO = "IMPEDIDO"
    INCOMPATIVEL = "INCOMPATIVEL"
    NAO_MENSURAVEL = "NAO_MENSURAVEL"
    AUSENTE = "AUSENTE"


class Lateralidade(str, enum.Enum):
    OD = "OD"
    OE = "OE"


class Imitanciometria(Base):
    """Imitanciometria (Timpanometria e Reflexos Acústicos) do paciente."""
    __tablename__ = "audiogram_imitanciometrias"

    id_imitanciometria = Column("id_imitanciometria", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_imitanciometria = Column("dt_imitanciometria", DateTime(timezone=True), server_default=func.now(), nullable=False)
    id_equipamento = Column("id_equipamento", Integer, nullable=True)
    ds_calibracao = Column("ds_calibracao", String(200), nullable=True)  # identificação/observação de calibração
    ds_tipo = Column("ds_tipo", SQLEnum(TipoImitanciometria), default=TipoImitanciometria.TIMPANOMETRIA, nullable=False)
    ds_condicao_meato_od = Column("ds_condicao_meato_od", String(100), nullable=True)
    ds_condicao_meato_oe = Column("ds_condicao_meato_oe", String(100), nullable=True)
    ds_observacoes = Column("ds_observacoes", Text, nullable=True)
    ds_status = Column("ds_status", String(20), default="RASCUNHO", nullable=False)  # RASCUNHO, FINALIZADA, CORRIGIDA, ARQUIVADA
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_atualizacao = Column("dt_atualizacao", DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    # Referências opcionais
    id_triagem_relacionada = Column("id_triagem_relacionada", Integer, ForeignKey("audiogram_triagens_auditivas.id_triagem"), nullable=True)
    id_exame_relacionado = Column("id_exame_relacionado", Integer, ForeignKey("audiogram_exames.id_exame"), nullable=True)
    # Correção
    id_imitanciometria_original = Column("id_imitanciometria_original", Integer, ForeignKey("audiogram_imitanciometrias.id_imitanciometria"), nullable=True)
    ds_motivo_correcao = Column("ds_motivo_correcao", Text, nullable=True)

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="imitanciometrias")
    usuario = relationship("User")
    triagem_relacionada = relationship("TriagemAuditiva", foreign_keys=[id_triagem_relacionada])
    exame_relacionado = relationship("Exame", foreign_keys=[id_exame_relacionado])
    imitanciometria_original = relationship("Imitanciometria", remote_side=[id_imitanciometria], foreign_keys=[id_imitanciometria_original])
    medidas = relationship("ImitanciometriaMedida", back_populates="imitanciometria", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Imitanciometria id={self.id_imitanciometria} paciente={self.id_paciente} tipo={self.ds_tipo} status={self.ds_status}>"


class ImitanciometriaMedida(Base):
    """Medida individual de imitanciometria (por lateralidade, frequência, tipo)."""
    __tablename__ = "audiogram_imitanciometria_medidas"

    id_medida = Column("id_medida", Integer, primary_key=True, index=True)
    id_imitanciometria = Column("id_imitanciometria", Integer, ForeignKey("audiogram_imitanciometrias.id_imitanciometria"), nullable=False, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    ds_tipo_avaliacao = Column("ds_tipo_avaliacao", SQLEnum(TipoImitanciometria), nullable=False)  # TIMPANOMETRIA ou REFLEXOS_ACUSTICOS
    ds_lateralidade = Column("ds_lateralidade", SQLEnum(Lateralidade), nullable=False)  # OD ou OE
    # Timpanometria
    nr_pressao_pico = Column("nr_pressao_pico", Numeric(6, 1), nullable=True)  # daPa
    nr_compliance = Column("nr_compliance", Numeric(6, 2), nullable=True)  # ml ou mmho
    nr_volume_equivalente = Column("nr_volume_equivalente", Numeric(6, 2), nullable=True)  # ml
    nr_gradiente = Column("nr_gradiente", Numeric(6, 1), nullable=True)  # daPa
    ds_classificacao_curva = Column("ds_classificacao_curva", String(50), nullable=True)  # A, As, Ad, B, C - registrada pelo profissional
    # Reflexos Acústicos
    nr_frequencia = Column("nr_frequencia", Integer, nullable=True)  # Hz (500, 1000, 2000, 4000)
    nr_nivel_db = Column("nr_nivel_db", Integer, nullable=True)  # dB HL
    ds_tipo_reflexo = Column("ds_tipo_reflexo", String(20), nullable=True)  # IPSILATERAL ou CONTRALATERAL
    ds_estado = Column("ds_estado", SQLEnum(EstadoMedida), default=EstadoMedida.NAO_REALIZADO, nullable=False)
    ds_observacoes = Column("ds_observacoes", Text, nullable=True)

    # Relacionamentos
    imitanciometria = relationship("Imitanciometria", back_populates="medidas")
    tenant = relationship("Tenant")

    def __repr__(self):
        return f"<ImitanciometriaMedida id={self.id_medida} imit={self.id_imitanciometria} lateralidade={self.ds_lateralidade} tipo={self.ds_tipo_avaliacao}>"


class HistoricoEncaminhamento(Base):
    """Histórico de mudanças de status do encaminhamento."""
    __tablename__ = "audiogram_encaminhamento_historico"

    id_historico = Column("id_historico", Integer, primary_key=True, index=True)
    id_encaminhamento = Column("id_encaminhamento", Integer, ForeignKey("audiogram_encaminhamentos.id_encaminhamento"), nullable=False, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    dt_mudanca = Column("dt_mudanca", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_status_anterior = Column("ds_status_anterior", String(20), nullable=True)
    ds_status_novo = Column("ds_status_novo", String(20), nullable=False)
    ds_observacao = Column("ds_observacao", Text, nullable=True)

    # Relacionamentos
    encaminhamento = relationship("Encaminhamento")
    tenant = relationship("Tenant")
    usuario = relationship("User")

    def __repr__(self):
        return f"<HistoricoEncaminhamento id={self.id_historico} encaminhamento={self.id_encaminhamento} {self.ds_status_anterior}->{self.ds_status_novo}>"


class TimelineEvento(Base):
    """Evento da linha do tempo longitudinal do paciente (view composta)."""
    __tablename__ = "audiogram_timeline_eventos"

    id_evento = Column("id_evento", Integer, primary_key=True, index=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_paciente = Column("id_paciente", Integer, ForeignKey("audiogram_pacientes.id_paciente"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False)
    ds_tipo = Column("ds_tipo", SQLEnum(TipoEventoTimeline), nullable=False)
    id_referencia = Column("id_referencia", Integer, nullable=True)  # ID do exame, queixa, retorno, etc.
    dt_evento = Column("dt_evento", DateTime(timezone=True), server_default=func.now(), nullable=False)
    ds_resumo = Column("ds_resumo", String(500), nullable=True)
    ds_detalhes = Column("ds_detalhes", Text, nullable=True)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relacionamentos
    tenant = relationship("Tenant")
    paciente = relationship("Paciente", back_populates="timeline_eventos")
    usuario = relationship("User")

    def __repr__(self):
        return f"<TimelineEvento id={self.id_evento} tipo={self.ds_tipo} paciente={self.id_paciente}>"
