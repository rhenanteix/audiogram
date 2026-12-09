"""Schemas para Fase 3 — Reabilitação Auditiva e Aparelhos."""
from datetime import datetime, date
from enum import Enum
from typing import Optional, List, Any
from pydantic import BaseModel, field_validator, ConfigDict

from app.db.models import (
    StatusDispositivo,
    TipoOrigemDispositivo,
    TipoAcompanhamentoSubjetivo,
    StatusRevisao,
)


# ── DispositivoAuditivo ───────────────────────────────────────────────────────

class DispositivoBase(BaseModel):
    ds_fabricante: Optional[str] = None
    ds_modelo: Optional[str] = None
    ds_tipo: Optional[str] = None
    ds_lateralidade: Optional[str] = None
    ds_numero_serie: Optional[str] = None
    ds_identificador_interno: Optional[str] = None
    ds_estilo_tecnologia: Optional[str] = None
    ds_canal_configuracao: Optional[str] = None
    dt_prescricao: Optional[str] = None
    dt_entrega: Optional[str] = None
    dt_inicio_uso: Optional[str] = None
    ds_status: StatusDispositivo = StatusDispositivo.PRESCRITO
    ds_observacoes: Optional[str] = None

    # Origem clínica
    ds_tipo_origem: Optional[TipoOrigemDispositivo] = None
    id_origem: Optional[int] = None

    @field_validator("ds_lateralidade")
    @classmethod
    def lateralidade_valida(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v.upper() not in ("OD", "OE", "BINAURAL"):
            raise ValueError("Lateralidade deve ser OD, OE ou BINAURAL.")
        return v.upper() if v else None


class DispositivoCreate(DispositivoBase):
    pass


class DispositivoUpdate(BaseModel):
    ds_fabricante: Optional[str] = None
    ds_modelo: Optional[str] = None
    ds_tipo: Optional[str] = None
    ds_lateralidade: Optional[str] = None
    ds_numero_serie: Optional[str] = None
    ds_identificador_interno: Optional[str] = None
    ds_estilo_tecnologia: Optional[str] = None
    ds_canal_configuracao: Optional[str] = None
    dt_prescricao: Optional[str] = None
    dt_entrega: Optional[str] = None
    dt_inicio_uso: Optional[str] = None
    ds_status: Optional[StatusDispositivo] = None
    ds_observacoes: Optional[str] = None
    ds_tipo_origem: Optional[TipoOrigemDispositivo] = None
    id_origem: Optional[int] = None


class DispositivoStatusUpdate(BaseModel):
    ds_status: StatusDispositivo
    ds_observacao: Optional[str] = None


class DispositivoResponse(DispositivoBase):
    model_config = ConfigDict(from_attributes=True)

    id_dispositivo: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_prescricao: Optional[datetime] = None
    dt_entrega: Optional[datetime] = None
    dt_inicio_uso: Optional[datetime] = None
    ds_status: StatusDispositivo
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime


class HistoricoStatusDispositivoResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_historico: int
    id_dispositivo: int
    id_tenant: int
    id_usuario: int
    dt_mudanca: datetime
    ds_status_anterior: Optional[str] = None
    ds_status_novo: str
    ds_observacao: Optional[str] = None


# ── RegistroAdaptacao ─────────────────────────────────────────────────────────

class AdaptacaoBase(BaseModel):
    ds_procedimento: Optional[str] = None
    ds_configuracao_utilizada: Optional[str] = None
    ds_ouvido_direito: Optional[str] = None
    ds_ouvido_esquerdo: Optional[str] = None
    ds_orientacao_entregue: Optional[str] = None
    ds_experiencia_inicial: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None

    ds_tipo_origem: Optional[TipoOrigemDispositivo] = None
    id_origem: Optional[int] = None


class AdaptacaoCreate(AdaptacaoBase):
    id_dispositivo: int


class AdaptacaoUpdate(BaseModel):
    ds_procedimento: Optional[str] = None
    ds_configuracao_utilizada: Optional[str] = None
    ds_ouvido_direito: Optional[str] = None
    ds_ouvido_esquerdo: Optional[str] = None
    ds_orientacao_entregue: Optional[str] = None
    ds_experiencia_inicial: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None
    ds_tipo_origem: Optional[TipoOrigemDispositivo] = None
    id_origem: Optional[int] = None


class AdaptacaoResponse(AdaptacaoBase):
    model_config = ConfigDict(from_attributes=True)

    id_adaptacao: int
    id_tenant: int
    id_paciente: int
    id_dispositivo: int
    id_usuario: int
    dt_adaptacao: datetime
    ds_status: str
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime


# ── AjusteDispositivo ─────────────────────────────────────────────────────────

class AjusteBase(BaseModel):
    ds_motivo: Optional[str] = None
    ds_contexto: Optional[str] = None
    ds_orelha: Optional[str] = None
    ds_alteracao_realizada: Optional[str] = None
    ds_resultado_observado: Optional[str] = None
    ds_orientacao_fornecida: Optional[str] = None
    dt_proximo_acompanhamento: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None

    @field_validator("ds_orelha")
    @classmethod
    def orelha_valida(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v.upper() not in ("OD", "OE", "BINAURAL"):
            raise ValueError("Orelha deve ser OD, OE ou BINAURAL.")
        return v.upper() if v else None


class AjusteCreate(AjusteBase):
    id_dispositivo: int


class AjusteUpdate(BaseModel):
    ds_motivo: Optional[str] = None
    ds_contexto: Optional[str] = None
    ds_orelha: Optional[str] = None
    ds_alteracao_realizada: Optional[str] = None
    ds_resultado_observado: Optional[str] = None
    ds_orientacao_fornecida: Optional[str] = None
    dt_proximo_acompanhamento: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class AjusteResponse(AjusteBase):
    model_config = ConfigDict(from_attributes=True)

    id_ajuste: int
    id_tenant: int
    id_paciente: int
    id_dispositivo: int
    id_usuario: int
    dt_ajuste: datetime
    ds_status: str
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime


# ── DevolucaoDispositivo ──────────────────────────────────────────────────────

class DevolucaoBase(BaseModel):
    ds_motivo: Optional[str] = None
    ds_pessoa_recebeu: Optional[str] = None
    ds_estado_dispositivo: Optional[str] = None
    ds_condicao_observada: Optional[str] = None
    ds_destino_registrado: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class DevolucaoCreate(DevolucaoBase):
    id_dispositivo: int


class DevolucaoUpdate(BaseModel):
    ds_motivo: Optional[str] = None
    ds_pessoa_recebeu: Optional[str] = None
    ds_estado_dispositivo: Optional[str] = None
    ds_condicao_observada: Optional[str] = None
    ds_destino_registrado: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class DevolucaoResponse(DevolucaoBase):
    model_config = ConfigDict(from_attributes=True)

    id_devolucao: int
    id_tenant: int
    id_paciente: int
    id_dispositivo: int
    id_usuario: int
    dt_devolucao: datetime
    ds_status: str
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime


# ── AcompanhamentoSubjetivo ───────────────────────────────────────────────────

class AcompanhamentoSubjetivoBase(BaseModel):
    id_dispositivo: Optional[int] = None
    ds_tipo: TipoAcompanhamentoSubjetivo
    ds_resposta: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class AcompanhamentoSubjetivoCreate(AcompanhamentoSubjetivoBase):
    pass


class AcompanhamentoSubjetivoUpdate(BaseModel):
    ds_resposta: Optional[str] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class AcompanhamentoSubjetivoResponse(AcompanhamentoSubjetivoBase):
    model_config = ConfigDict(from_attributes=True)

    id_acompanhamento: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_acompanhamento: datetime
    ds_tipo: TipoAcompanhamentoSubjetivo
    ds_status: str
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime


# ── Questionario ──────────────────────────────────────────────────────────────

class QuestionarioBase(BaseModel):
    nm_questionario: str
    ds_versao: Optional[str] = None
    ds_escala: Optional[str] = None
    ds_instrucoes: Optional[str] = None


class QuestionarioCreate(QuestionarioBase):
    pass


class QuestionarioUpdate(BaseModel):
    nm_questionario: Optional[str] = None
    ds_versao: Optional[str] = None
    ds_escala: Optional[str] = None
    ds_instrucoes: Optional[str] = None


class QuestionarioResponse(QuestionarioBase):
    model_config = ConfigDict(from_attributes=True)

    id_questionario: int
    id_tenant: int
    id_usuario: int
    fl_ativo: int
    dt_criacao: datetime


# ── AplicacaoQuestionario ─────────────────────────────────────────────────────

class AplicacaoQuestionarioBase(BaseModel):
    id_dispositivo: Optional[int] = None
    id_questionario: Optional[int] = None
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class AplicacaoQuestionarioCreate(AplicacaoQuestionarioBase):
    pass


class AplicacaoQuestionarioUpdate(BaseModel):
    ds_status: Optional[str] = None
    ds_observacoes: Optional[str] = None


class AplicacaoQuestionarioResponse(AplicacaoQuestionarioBase):
    model_config = ConfigDict(from_attributes=True)

    id_aplicacao: int
    id_tenant: int
    id_paciente: int
    id_questionario: Optional[int] = None
    id_dispositivo: Optional[int] = None
    id_usuario: int
    dt_aplicacao: datetime
    ds_status: str
    fl_ativo: int
    dt_criacao: datetime


# ── RespostaQuestionario ──────────────────────────────────────────────────────

class RespostaQuestionarioBase(BaseModel):
    ds_pergunta: str
    ds_resposta: Optional[str] = None
    nr_valor_numerico: Optional[float] = None
    ds_observacao: Optional[str] = None


class RespostaQuestionarioCreate(RespostaQuestionarioBase):
    pass


class RespostaQuestionarioResponse(RespostaQuestionarioBase):
    model_config = ConfigDict(from_attributes=True)

    id_resposta: int
    id_aplicacao: int
    id_tenant: int
    dt_criacao: datetime


# ── RevisaoAcompanhamento ─────────────────────────────────────────────────────

class RevisaoBase(BaseModel):
    id_dispositivo: Optional[int] = None
    dt_prevista: str
    ds_motivo: Optional[str] = None
    ds_origem_solicitacao: Optional[str] = None
    ds_status: StatusRevisao = StatusRevisao.AGENDADA
    ds_observacoes: Optional[str] = None
    ds_registro_correspondente: Optional[str] = None


class RevisaoCreate(RevisaoBase):
    pass


class RevisaoUpdate(BaseModel):
    id_dispositivo: Optional[int] = None
    dt_prevista: Optional[str] = None
    dt_realizada: Optional[str] = None
    ds_motivo: Optional[str] = None
    ds_origem_solicitacao: Optional[str] = None
    ds_status: Optional[StatusRevisao] = None
    ds_observacoes: Optional[str] = None
    ds_registro_correspondente: Optional[str] = None


class RevisaoResponse(RevisaoBase):
    model_config = ConfigDict(from_attributes=True)

    id_revisao: int
    id_tenant: int
    id_paciente: int
    id_dispositivo: Optional[int] = None
    id_usuario: int
    dt_prevista: datetime
    dt_realizada: Optional[datetime] = None
    ds_status: StatusRevisao
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime


# ── Timeline extendida ────────────────────────────────────────────────────────

class TipoEventoTimelineExt(str, Enum):
    EXAME = "EXAME"
    LAUDO = "LAUDO"
    QUEIXA = "QUEIXA"
    RETORNO = "RETORNO"
    ENCAMINHAMENTO = "ENCAMINHAMENTO"
    PLANO = "PLANO"
    TRIAGEM = "TRIAGEM"
    IMITANCIOMETRIA = "IMITANCIOMETRIA"
    DISPOSITIVO = "DISPOSITIVO"
    ADAPTACAO = "ADAPTACAO"
    ENTREGA = "ENTREGA"
    AJUSTE = "AJUSTE"
    DEVOLUCAO = "DEVOLUCAO"
    ACOMPANHAMENTO_SUBJETIVO = "ACOMPANHAMENTO_SUBJETIVO"
    QUESTIONARIO = "QUESTIONARIO"
    REVISAO = "REVISAO"


# ── Timeline extendida ────────────────────────────────────────────────────────