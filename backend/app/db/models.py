# app/db/models.py
from sqlalchemy import Column, Integer, String, DateTime, Numeric, ForeignKey, LargeBinary, Date, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.session import Base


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
    empresas = relationship("Empresa", back_populates="tenant")
    trabalhadores = relationship("Trabalhador", back_populates="tenant")
    asos = relationship("ASO", back_populates="tenant")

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
    id_paciente = Column("id_paciente", Integer, nullable=False, index=True)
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


# ── SST: Medicina do Trabalho (Fases 1–2) ────────────────────────────────────


class Empresa(Base):
    """Empresa cliente da clínica (quem emprega os trabalhadores).

    Pertence a um tenant (a clínica). O trabalhador pertence à empresa, nunca
    diretamente à clínica — decisão de LGPD (ver ROADMAP-SST.md).
    """
    __tablename__ = "audiogram_empresas"

    id_empresa = Column("id_empresa", Integer, primary_key=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    nm_razao_social = Column("nm_razao_social", String(200), nullable=False)
    nm_fantasia = Column("nm_fantasia", String(200), nullable=True)
    ds_cnpj = Column("ds_cnpj", String(20), nullable=True)
    ds_cnae = Column("ds_cnae", String(20), nullable=True)
    nr_grau_risco = Column("nr_grau_risco", Integer, default=2, nullable=False)
    ds_email = Column("ds_email", String(200), nullable=True)
    ds_telefone = Column("ds_telefone", String(30), nullable=True)
    ds_endereco = Column("ds_endereco", String(300), nullable=True)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)

    tenant = relationship("Tenant", back_populates="empresas")
    trabalhadores = relationship("Trabalhador", back_populates="empresa")
    asos = relationship("ASO", back_populates="empresa")

    def __repr__(self):
        return f"<Empresa id={self.id_empresa} nome={self.nm_fantasia or self.nm_razao_social}>"


class Trabalhador(Base):
    """Trabalhador vinculado a uma empresa cliente da clínica."""
    __tablename__ = "audiogram_trabalhadores"

    id_trabalhador = Column("id_trabalhador", Integer, primary_key=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_empresa = Column("id_empresa", Integer, ForeignKey("audiogram_empresas.id_empresa"), nullable=False, index=True)
    nm_trabalhador = Column("nm_trabalhador", String(200), nullable=False)
    ds_cpf = Column("ds_cpf", String(14), nullable=False)
    dt_nascimento = Column("dt_nascimento", Date, nullable=True)
    ds_funcao = Column("ds_funcao", String(100), nullable=True)
    ds_setor = Column("ds_setor", String(100), nullable=True)
    dt_admissao = Column("dt_admissao", Date, nullable=True)
    fl_ativo = Column("fl_ativo", Integer, default=1, nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)

    tenant = relationship("Tenant", back_populates="trabalhadores")
    empresa = relationship("Empresa", back_populates="trabalhadores")
    asos = relationship("ASO", back_populates="trabalhador")

    def __repr__(self):
        return f"<Trabalhador id={self.id_trabalhador} nome={self.nm_trabalhador}>"


class ASO(Base):
    """Atestado de Saúde Ocupacional (NR-7 / PCMSO).

    Ciclo igual ao do exame: RASCUNHO → FINALIZADO → PDF. A validade
    (dt_validade) é a data do próximo periódico, calculada em
    app/core/prazos_aso.py — prazos-padrão da NR-7, a validar com médico do
    trabalho antes de produção. O demissional não tem validade (None).
    ds_exames_ids guarda, em JSON, os ids de Exame vinculados ao ASO.
    """
    __tablename__ = "audiogram_asos"

    id_aso = Column("id_aso", Integer, primary_key=True)
    id_tenant = Column("id_tenant", Integer, ForeignKey("audiogram_tenants.id_tenant"), nullable=False, index=True)
    id_trabalhador = Column("id_trabalhador", Integer, ForeignKey("audiogram_trabalhadores.id_trabalhador"), nullable=False, index=True)
    id_empresa = Column("id_empresa", Integer, ForeignKey("audiogram_empresas.id_empresa"), nullable=False, index=True)
    id_usuario = Column("id_usuario", Integer, ForeignKey("audiogram_usuarios.id_usuario"), nullable=False, index=True)
    ds_tipo = Column("ds_tipo", String(20), nullable=False)  # ADMISSIONAL/PERIODICO/DEMISSIONAL/MUDANCA_FUNCAO/RETORNO_TRABALHO
    ds_resultado = Column("ds_resultado", String(25), nullable=True)  # APTO/APTO_COM_RESTRICOES/INAPTO
    ds_riscos = Column("ds_riscos", Text, nullable=True)
    ds_exames_ids = Column("ds_exames_ids", Text, nullable=True)  # JSON: [id_exame, ...]
    ds_restricoes = Column("ds_restricoes", Text, nullable=True)
    ds_observacoes = Column("ds_observacoes", Text, nullable=True)
    dt_aso = Column("dt_aso", Date, nullable=False)
    dt_validade = Column("dt_validade", Date, nullable=True)
    ds_status = Column("ds_status", String(20), default="RASCUNHO", nullable=False)
    dt_criacao = Column("dt_criacao", DateTime(timezone=True), server_default=func.now(), nullable=False)
    dt_finalizacao = Column("dt_finalizacao", DateTime(timezone=True), nullable=True)

    tenant = relationship("Tenant", back_populates="asos")
    trabalhador = relationship("Trabalhador", back_populates="asos")
    empresa = relationship("Empresa", back_populates="asos")
    usuario = relationship("User")

    @property
    def nm_trabalhador(self) -> str | None:
        return self.trabalhador.nm_trabalhador if self.trabalhador else None

    @property
    def nm_empresa(self) -> str | None:
        if not self.empresa:
            return None
        return self.empresa.nm_fantasia or self.empresa.nm_razao_social

    def __repr__(self):
        return f"<ASO id={self.id_aso} tipo={self.ds_tipo} status={self.ds_status}>"
