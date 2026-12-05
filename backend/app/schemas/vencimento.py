# app/schemas/vencimento.py
from pydantic import BaseModel
from typing import Optional
from datetime import date


class VencimentoItem(BaseModel):
    id_trabalhador: int
    nm_trabalhador: str
    ds_cpf: str
    ds_funcao: Optional[str] = None
    ds_setor: Optional[str] = None
    id_empresa: int
    nm_empresa: Optional[str] = None
    dt_ultimo_aso: Optional[date] = None
    dt_validade: Optional[date] = None
    dias_restantes: Optional[int] = None
    # VENCIDO | VENCENDO | SEM_ASO
    ds_situacao: str


class VencimentoResumo(BaseModel):
    vencidos: int = 0
    vencendo_30: int = 0
    vencendo_90: int = 0
    sem_aso: int = 0
    total_trabalhadores: int = 0


class VencimentosResponse(BaseModel):
    dias: int
    total: int
    items: list[VencimentoItem]
