"""Schemas para Imitanciometria."""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict
from app.db.models import TipoImitanciometria, EstadoMedida, Lateralidade


class ImitanciometriaMedidaBase(BaseModel):
    ds_tipo_avaliacao: TipoImitanciometria = Field(..., description="TIMPANOMETRIA ou REFLEXOS_ACUSTICOS")
    ds_lateralidade: Lateralidade = Field(..., description="OD ou OE")
    # Timpanometria
    nr_pressao_pico: Optional[float] = Field(None, description="Pressão de pico (daPa)")
    nr_compliance: Optional[float] = Field(None, description="Compliance (ml ou mmho)")
    nr_volume_equivalente: Optional[float] = Field(None, description="Volume equivalente (ml)")
    nr_gradiente: Optional[float] = Field(None, description="Gradiente (daPa)")
    ds_classificacao_curva: Optional[str] = Field(None, max_length=50, description="Classificação da curva (A, As, Ad, B, C)")
    # Reflexos Acústicos
    nr_frequencia: Optional[int] = Field(None, description="Frequência (Hz: 500, 1000, 2000, 4000)")
    nr_nivel_db: Optional[int] = Field(None, description="Nível (dB HL)")
    ds_tipo_reflexo: Optional[str] = Field(None, max_length=20, description="IPSILATERAL ou CONTRALATERAL")
    ds_estado: EstadoMedida = Field(default=EstadoMedida.NAO_REALIZADO, description="Estado da medida")
    ds_observacoes: Optional[str] = None


class ImitanciometriaMedidaCreate(ImitanciometriaMedidaBase):
    pass


class ImitanciometriaMedidaUpdate(BaseModel):
    ds_tipo_avaliacao: Optional[TipoImitanciometria] = None
    ds_lateralidade: Optional[Lateralidade] = None
    nr_pressao_pico: Optional[float] = None
    nr_compliance: Optional[float] = None
    nr_volume_equivalente: Optional[float] = None
    nr_gradiente: Optional[float] = None
    ds_classificacao_curva: Optional[str] = Field(None, max_length=50)
    nr_frequencia: Optional[int] = None
    nr_nivel_db: Optional[int] = None
    ds_tipo_reflexo: Optional[str] = Field(None, max_length=20)
    ds_estado: Optional[EstadoMedida] = None
    ds_observacoes: Optional[str] = None


class ImitanciometriaMedidaResponse(ImitanciometriaMedidaBase):
    model_config = ConfigDict(from_attributes=True)

    id_medida: int
    id_imitanciometria: int
    id_tenant: int


class ImitanciometriaBase(BaseModel):
    id_equipamento: Optional[int] = Field(None, description="Equipamento utilizado")
    ds_calibracao: Optional[str] = Field(None, max_length=200, description="Identificação/observação de calibração")
    ds_tipo: TipoImitanciometria = Field(default=TipoImitanciometria.TIMPANOMETRIA, description="TIMPANOMETRIA ou REFLEXOS_ACUSTICOS")
    ds_condicao_meato_od: Optional[str] = Field(None, max_length=100, description="Condição do meato OD")
    ds_condicao_meato_oe: Optional[str] = Field(None, max_length=100, description="Condição do meato OE")
    ds_observacoes: Optional[str] = None
    id_triagem_relacionada: Optional[int] = Field(None, description="Triagem auditiva relacionada")
    id_exame_relacionado: Optional[int] = Field(None, description="Exame relacionado")


class ImitanciometriaCreate(ImitanciometriaBase):
    medidas: List[ImitanciometriaMedidaCreate] = Field(default_factory=list, description="Lista de medidas")


class ImitanciometriaUpdate(BaseModel):
    id_equipamento: Optional[int] = None
    ds_calibracao: Optional[str] = Field(None, max_length=200)
    ds_tipo: Optional[TipoImitanciometria] = None
    ds_condicao_meato_od: Optional[str] = Field(None, max_length=100)
    ds_condicao_meato_oe: Optional[str] = Field(None, max_length=100)
    ds_observacoes: Optional[str] = None
    ds_status: Optional[str] = None
    id_triagem_relacionada: Optional[int] = None
    id_exame_relacionado: Optional[int] = None
    medidas: Optional[List[ImitanciometriaMedidaCreate]] = None


class ImitanciometriaCorrecao(BaseModel):
    """Schema para correção de imitanciometria (cria nova versão)."""
    ds_motivo_correcao: str = Field(..., min_length=1, max_length=1000, description="Motivo da correção")
    id_equipamento: Optional[int] = None
    ds_calibracao: Optional[str] = Field(None, max_length=200)
    ds_tipo: Optional[TipoImitanciometria] = None
    ds_condicao_meato_od: Optional[str] = Field(None, max_length=100)
    ds_condicao_meato_oe: Optional[str] = Field(None, max_length=100)
    ds_observacoes: Optional[str] = None
    ds_status: Optional[str] = None
    id_triagem_relacionada: Optional[int] = None
    id_exame_relacionado: Optional[int] = None
    medidas: Optional[List[ImitanciometriaMedidaCreate]] = None


class ImitanciometriaResponse(ImitanciometriaBase):
    model_config = ConfigDict(from_attributes=True)

    id_imitanciometria: int
    id_tenant: int
    id_paciente: int
    id_usuario: int
    dt_imitanciometria: datetime
    ds_status: str
    fl_ativo: int
    dt_criacao: datetime
    dt_atualizacao: datetime
    id_imitanciometria_original: Optional[int] = None
    ds_motivo_correcao: Optional[str] = None
    medidas: List[ImitanciometriaMedidaResponse] = []


class ImitanciometriaListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_imitanciometria: int
    id_paciente: int
    id_usuario: int
    dt_imitanciometria: datetime
    ds_tipo: TipoImitanciometria
    ds_status: str
    fl_ativo: int