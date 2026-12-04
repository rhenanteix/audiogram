# app/schemas/prontuario.py
from pydantic import BaseModel, field_validator
from typing import Optional, Any
from datetime import datetime, date


# Tipos de prontuário suportados (ds_tipo)
TIPOS_PRONTUARIO = {
    "PRONTUARIO_CLINICO": "Prontuário Clínico",
    "ANAMNESE_AUDIOPEDICA": "Anamnese Audiológica",
    "AVALIACAO_PSICOSSOCIAL": "Avaliação Psicossocial",
    "PRONTUARIO_MEDICO": "Prontuário Médico",
    "QUESTIONARIO_MEDICO": "Questionário Médico",
    "TESTE_ROMBERG": "Teste de Romberg",
    "PRONTUARIO_CLINICO_COMPLETO": "Prontuário Clínico (Completo)",
    "ACUIDADE_VISUAL": "Atestado de Acuidade Visual",
}


class ProntuarioCreate(BaseModel):
    id_paciente: int
    nm_paciente: str
    dt_nascimento_paciente: Optional[str] = None
    id_atendimento: Optional[int] = None
    ds_tipo: str
    ds_queixa_principal: Optional[str] = None
    ds_observacoes: Optional[str] = None
    ds_dados: dict[str, Any] = {}

    @field_validator("nm_paciente")
    @classmethod
    def nome_paciente_obrigatorio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Nome do paciente é obrigatório.")
        return v.strip()

    @field_validator("ds_tipo")
    @classmethod
    def tipo_valido(cls, v: str) -> str:
        if v not in TIPOS_PRONTUARIO:
            raise ValueError(f"Tipo de prontuário inválido: {v}")
        return v


class ProntuarioResponse(BaseModel):
    id_exame: int
    id_tenant: int
    id_paciente: int
    nm_paciente: Optional[str] = None
    dt_nascimento_paciente: Optional[date] = None
    id_atendimento: Optional[int] = None
    id_usuario: int
    ds_tipo: str
    ds_status: str
    ds_queixa_principal: Optional[str] = None
    ds_observacoes: Optional[str] = None
    ds_dados: Optional[dict[str, Any]] = None
    dt_exame: datetime

    model_config = {"from_attributes": True}


class ProntuarioGerencialItem(BaseModel):
    id_exame: int
    id_paciente: int
    nm_paciente: Optional[str] = None
    ds_tipo: str
    ds_status: str
    dt_exame: datetime
    nr_laudos: int = 0


class ProntuarioGerencialResponse(BaseModel):
    total: int
    items: list[ProntuarioGerencialItem]