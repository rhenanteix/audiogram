# app/schemas/paciente.py
from pydantic import BaseModel, field_validator
from typing import Optional, List, Any, Union
from datetime import datetime, date
from enum import Enum


# ── Enums ──────────────────────────────────────────────────────────────────────

class TipoEventoTimeline(str, Enum):
    EXAME = "EXAME"
    LAUDO = "LAUDO"
    QUEIXA = "QUEIXA"
    RETORNO = "RETORNO"
    ENCAMINHAMENTO = "ENCAMINHAMENTO"
    PLANO = "PLANO"
    TRIAGEM = "TRIAGEM"
    IMITANCIOMETRIA = "IMITANCIOMETRIA"


class StatusEncaminhamento(str, Enum):
    PENDENTE = "PENDENTE"
    AGENDADO = "AGENDADO"
    REALIZADO = "REALIZADO"
    CANCELADO = "CANCELADO"
    RECUSADO = "RECUSADO"


class PrioridadeEncaminhamento(str, Enum):
    BAIXA = "BAIXA"
    NORMAL = "NORMAL"
    ALTA = "ALTA"
    URGENTE = "URGENTE"


class TipoOrigemEncaminhamento(str, Enum):
    TRIAGEM = "TRIAGEM"
    IMITANCIOMETRIA = "IMITANCIOMETRIA"
    EXAME = "EXAME"
    QUEIXA = "QUEIXA"
    RETORNO = "RETORNO"
    PLANO = "PLANO"


class StatusPlano(str, Enum):
    EM_ANDAMENTO = "EM_ANDAMENTO"
    CONCLUIDO = "CONCLUIDO"
    CANCELADO = "CANCELADO"


# ── Paciente ──────────────────────────────────────────────────────────────────

class PacienteBase(BaseModel):
    nm_paciente: str
    dt_nascimento: Optional[str] = None
    ds_sexo: Optional[str] = None
    ds_documento: Optional[str] = None
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None
    ds_observacoes: Optional[str] = None

    @field_validator("nm_paciente")
    @classmethod
    def nome_obrigatorio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Nome do paciente é obrigatório.")
        return v.strip()

    @field_validator("ds_sexo")
    @classmethod
    def sexo_valido(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v.upper() not in ("M", "F", "O"):
            raise ValueError("Sexo deve ser M, F ou O.")
        return v.upper() if v else None


class PacienteCreate(PacienteBase):
    pass


class PacienteUpdate(PacienteBase):
    nm_paciente: Optional[str] = None

    @field_validator("nm_paciente")
    @classmethod
    def nome_obrigatorio_se_presente(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and (not v or not v.strip()):
            raise ValueError("Nome do paciente não pode ser vazio.")
        return v.strip() if v else None


class PacienteResponse(BaseModel):
    id_paciente: int
    id_tenant: int
    nm_paciente: str
    dt_nascimento: Optional[date] = None
    ds_sexo: Optional[str] = None
    ds_documento: Optional[str] = None
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None
    ds_observacoes: Optional[str] = None
    fl_ativo: int
    nr_exames: int = 0
    dt_criacao: datetime

    model_config = {"from_attributes": True}


class PacienteGerencialResponse(BaseModel):
    total: int
    items: List[PacienteResponse]


# ── Queixa ────────────────────────────────────────────────────────────────────

class QueixaCreate(BaseModel):
    ds_queixa: str

    @field_validator("ds_queixa")
    @classmethod
    def queixa_obrigatoria(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Queixa é obrigatória.")
        return v.strip()


class QueixaResponse(BaseModel):
    id_queixa: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_queixa: datetime
    ds_queixa: str
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime

    model_config = {"from_attributes": True}


# ── Retorno ────────────────────────────────────────────────────────────────────

class RetornoCreate(BaseModel):
    ds_retorno: str
    id_exame_origem: Optional[int] = None

    @field_validator("ds_retorno")
    @classmethod
    def retorno_obrigatorio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Retorno é obrigatório.")
        return v.strip()


class RetornoResponse(BaseModel):
    id_retorno: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_retorno: datetime
    ds_retorno: str
    id_exame_origem: Optional[int] = None
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime

    model_config = {"from_attributes": True}


# ── Encaminhamento ────────────────────────────────────────────────────────────

class EncaminhamentoCreate(BaseModel):
    ds_destino: str
    ds_motivo: Optional[str] = None
    ds_prioridade: PrioridadeEncaminhamento = PrioridadeEncaminhamento.NORMAL
    ds_tipo_origem: Optional[TipoOrigemEncaminhamento] = None
    id_origem: Optional[int] = None

    @field_validator("ds_destino")
    @classmethod
    def destino_obrigatorio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Destino do encaminhamento é obrigatório.")
        return v.strip()


class EncaminhamentoUpdate(BaseModel):
    ds_destino: Optional[str] = None
    ds_motivo: Optional[str] = None
    ds_status: Optional[StatusEncaminhamento] = None
    ds_prioridade: Optional[PrioridadeEncaminhamento] = None
    ds_tipo_origem: Optional[TipoOrigemEncaminhamento] = None
    id_origem: Optional[int] = None


class HistoricoEncaminhamentoResponse(BaseModel):
    model_config = {"from_attributes": True}

    id_historico: int
    id_encaminhamento: int
    id_tenant: int
    id_usuario: int
    dt_mudanca: datetime
    ds_status_anterior: Optional[str] = None
    ds_status_novo: str
    ds_observacao: Optional[str] = None


class EncaminhamentoResponse(BaseModel):
    model_config = {"from_attributes": True}

    id_encaminhamento: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_encaminhamento: datetime
    ds_destino: str
    ds_motivo: Optional[str] = None
    ds_status: str
    ds_prioridade: str
    dt_resolucao: Optional[datetime] = None
    ds_tipo_origem: Optional[str] = None
    id_origem: Optional[int] = None
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime
    historico: List[HistoricoEncaminhamentoResponse] = []


# ── PlanoAcompanhamento ──────────────────────────────────────────────────────

class PlanoAcompanhamentoCreate(BaseModel):
    ds_plano: str
    dt_proximo_retorno: Optional[str] = None

    @field_validator("ds_plano")
    @classmethod
    def plano_obrigatorio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Plano de acompanhamento é obrigatório.")
        return v.strip()


class PlanoAcompanhamentoUpdate(BaseModel):
    ds_plano: Optional[str] = None
    ds_status: Optional[StatusPlano] = None
    dt_proximo_retorno: Optional[str] = None


class PlanoAcompanhamentoResponse(BaseModel):
    id_plano: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_plano: datetime
    ds_plano: str
    ds_status: str
    dt_proximo_retorno: Optional[date] = None
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime

    model_config = {"from_attributes": True}


# ── TimelineEvento ───────────────────────────────────────────────────────────

class TimelineEventoResponse(BaseModel):
    id_evento: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    ds_tipo: TipoEventoTimeline
    id_referencia: Optional[int] = None
    dt_evento: datetime
    ds_resumo: Optional[str] = None
    ds_detalhes: Optional[str] = None
    fl_ativo: int
    dt_criacao: datetime

    model_config = {"from_attributes": True}


# ── TimelineItem (para a view composta) ──────────────────────────────────────

class TimelineItem(BaseModel):
    tipo: TipoEventoTimeline
    id_referencia: int
    dt_evento: Optional[datetime] = None
    ds_resumo: str
    ds_detalhes: Optional[str] = None
    id_usuario: Optional[int] = None


class TimelineCompletaResponse(BaseModel):
    items: List[TimelineItem]


# ── Comparação de Exames ─────────────────────────────────────────────────────

class ItemComparacaoBase(BaseModel):
    id_referencia: int
    tipo: str
    dt_evento: datetime
    ds_tipo: str
    ds_status: str
    ds_resumo: Optional[str] = None


class ExameComparacao(ItemComparacaoBase):
    id_exame: int
    id_paciente: int
    nm_paciente: Optional[str] = None
    id_usuario: int
    resultado_audio: Optional[Any] = None

    model_config = {"from_attributes": True}


class TriagemComparacao(ItemComparacaoBase):
    id_triagem: int
    id_paciente: int
    nm_paciente: Optional[str] = None
    id_usuario: int
    ds_tipo_triagem: Optional[str] = None
    ds_resultado_global: Optional[str] = None
    resultado_json: Optional[Any] = None

    model_config = {"from_attributes": True}


class ImitanciometriaComparacao(ItemComparacaoBase):
    id_imitanciometria: int
    id_paciente: int
    nm_paciente: Optional[str] = None
    id_usuario: int
    ds_tipo_imitanciometria: Optional[str] = None
    resultado_json: Optional[Any] = None

    model_config = {"from_attributes": True}


class ComparacaoResponse(BaseModel):
    items: List[Union[ExameComparacao, TriagemComparacao, ImitanciometriaComparacao]]
    avisos: List[str] = []


# ── Exportação de Histórico ──────────────────────────────────────────────────

class HistoricoPacienteItem(BaseModel):
    tipo: TipoEventoTimeline
    id_referencia: int
    dt_evento: datetime
    ds_resumo: str
    ds_detalhes: Optional[str] = None
    id_usuario: int
    nm_usuario: Optional[str] = None


class HistoricoPacienteResponse(BaseModel):
    paciente: PacienteResponse
    items: List[HistoricoPacienteItem]
    dt_geracao: datetime
    total_itens: int