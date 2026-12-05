# app/schemas/aso.py
from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime, date

from app.core.prazos_aso import TIPOS_ASO, RESULTADOS_ASO


class ASOCreate(BaseModel):
    id_trabalhador: int
    ds_tipo: str = "ADMISSIONAL"
    ds_resultado: Optional[str] = None
    ds_riscos: Optional[str] = None
    ds_exames_ids: list[int] = []
    ds_restricoes: Optional[str] = None
    ds_observacoes: Optional[str] = None
    dt_aso: Optional[date] = None

    @field_validator("ds_tipo")
    @classmethod
    def tipo_valido(cls, v: str) -> str:
        if v not in TIPOS_ASO:
            raise ValueError(f"Tipo de ASO inválido. Use: {', '.join(TIPOS_ASO)}.")
        return v

    @field_validator("ds_resultado")
    @classmethod
    def resultado_valido(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in RESULTADOS_ASO:
            raise ValueError(f"Resultado inválido. Use: {', '.join(RESULTADOS_ASO)}.")
        return v


class ASOUpdate(BaseModel):
    ds_tipo: Optional[str] = None
    ds_resultado: Optional[str] = None
    ds_riscos: Optional[str] = None
    ds_exames_ids: Optional[list[int]] = None
    ds_restricoes: Optional[str] = None
    ds_observacoes: Optional[str] = None
    dt_aso: Optional[date] = None

    @field_validator("ds_tipo")
    @classmethod
    def tipo_valido(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in TIPOS_ASO:
            raise ValueError(f"Tipo de ASO inválido. Use: {', '.join(TIPOS_ASO)}.")
        return v

    @field_validator("ds_resultado")
    @classmethod
    def resultado_valido(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and v not in RESULTADOS_ASO:
            raise ValueError(f"Resultado inválido. Use: {', '.join(RESULTADOS_ASO)}.")
        return v


class ASOResponse(BaseModel):
    id_aso: int
    id_tenant: int
    id_trabalhador: int
    id_empresa: int
    id_usuario: int
    ds_tipo: str
    ds_resultado: Optional[str] = None
    ds_riscos: Optional[str] = None
    ds_exames_ids: list[int] = []
    ds_restricoes: Optional[str] = None
    ds_observacoes: Optional[str] = None
    dt_aso: date
    dt_validade: Optional[date] = None
    ds_status: str
    dt_criacao: Optional[datetime] = None
    dt_finalizacao: Optional[datetime] = None
    nm_trabalhador: Optional[str] = None
    nm_empresa: Optional[str] = None

    model_config = {"from_attributes": True}

    @field_validator("ds_exames_ids", mode="before")
    @classmethod
    def exames_ids_json(cls, v):
        # No banco, ds_exames_ids é Text (JSON). Na resposta, vira lista.
        if v is None:
            return []
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            import json

            try:
                parsed = json.loads(v)
                return parsed if isinstance(parsed, list) else []
            except ValueError:
                return []
        return []


class ExameVinculadoResponse(BaseModel):
    id_exame: int
    ds_tipo: str
    ds_status: str
    dt_exame: datetime
    nm_paciente: Optional[str] = None

    model_config = {"from_attributes": True}


class UltimoASOResponse(BaseModel):
    aso: Optional[ASOResponse] = None
    exames: list[ExameVinculadoResponse] = []
