"""Schemas para Triagem Auditiva."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from app.db.models import TipoTriagem, StatusTriagem


class TriagemBase(BaseModel):
    ds_tipo: TipoTriagem = Field(..., description="Tipo de triagem auditiva")
    ds_motivo: Optional[str] = Field(None, max_length=500, description="Motivo/contexto da triagem")
    ds_procedimento: Optional[str] = Field(None, max_length=200, description="Método/procedimento utilizado")
    id_equipamento: Optional[int] = Field(None, description="Equipamento utilizado")
    ds_resultado: Optional[str] = Field(None, description="Resultados registrados")
    ds_resultado_global: Optional[str] = Field(None, max_length=100, description="Resultado global escolhido pelo profissional")
    ds_observacoes: Optional[str] = Field(None, description="Observações adicionais")
    id_exame_relacionado: Optional[int] = Field(None, description="Exame relacionado")
    id_encaminhamento_gerado: Optional[int] = Field(None, description="Encaminhamento gerado a partir desta triagem")


class TriagemCreate(TriagemBase):
    pass


class TriagemUpdate(BaseModel):
    ds_tipo: Optional[TipoTriagem] = None
    ds_motivo: Optional[str] = Field(None, max_length=500)
    ds_procedimento: Optional[str] = Field(None, max_length=200)
    id_equipamento: Optional[int] = None
    ds_resultado: Optional[str] = None
    ds_resultado_global: Optional[str] = Field(None, max_length=100)
    ds_observacoes: Optional[str] = None
    ds_status: Optional[StatusTriagem] = None
    id_exame_relacionado: Optional[int] = None
    id_encaminhamento_gerado: Optional[int] = None


class TriagemCorrecao(BaseModel):
    """Schema para correção de triagem (cria nova versão)."""
    ds_motivo_correcao: str = Field(..., min_length=1, max_length=1000, description="Motivo da correção")
    ds_tipo: Optional[TipoTriagem] = None
    ds_motivo: Optional[str] = Field(None, max_length=500)
    ds_procedimento: Optional[str] = Field(None, max_length=200)
    id_equipamento: Optional[int] = None
    ds_resultado: Optional[str] = None
    ds_resultado_global: Optional[str] = Field(None, max_length=100)
    ds_observacoes: Optional[str] = None
    ds_status: Optional[StatusTriagem] = None
    id_exame_relacionado: Optional[int] = None
    id_encaminhamento_gerado: Optional[int] = None


class TriagemResponse(TriagemBase):
    model_config = ConfigDict(from_attributes=True)

    id_triagem: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_triagem: datetime
    ds_status: StatusTriagem
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime
    id_triagem_original: Optional[int] = None
    ds_motivo_correcao: Optional[str] = None


class TriagemListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_triagem: int
    id_paciente: int
    id_usuario: int
    dt_triagem: datetime
    ds_tipo: TipoTriagem
    ds_resultado_global: Optional[str]
    ds_status: StatusTriagem
    fl_ativo: int