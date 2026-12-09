"""Repository para Triagem Auditiva."""
from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc, and_
from app.db.models import TriagemAuditiva, TipoTriagem, StatusTriagem, Encaminhamento
from app.schemas.triagem import TriagemCreate, TriagemUpdate, TriagemCorrecao


class TriagemRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, id_tenant: int, id_paciente: int, id_usuario: int, data: TriagemCreate) -> TriagemAuditiva:
        triagem = TriagemAuditiva(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_usuario=id_usuario,
            ds_tipo=data.ds_tipo,
            ds_motivo=data.ds_motivo,
            ds_procedimento=data.ds_procedimento,
            id_equipamento=data.id_equipamento,
            ds_resultado=data.ds_resultado,
            ds_resultado_global=data.ds_resultado_global,
            ds_observacoes=data.ds_observacoes,
            id_exame_relacionado=data.id_exame_relacionado,
            id_encaminhamento_gerado=data.id_encaminhamento_gerado,
            ds_status=StatusTriagem.RASCUNHO,
        )
        self.db.add(triagem)
        self.db.flush()
        return triagem

    def get_by_id(self, id_tenant: int, id_triagem: int) -> Optional[TriagemAuditiva]:
        return self.db.query(TriagemAuditiva).filter(
            TriagemAuditiva.id_tenant == id_tenant,
            TriagemAuditiva.id_triagem == id_triagem,
        ).first()

    def get_by_id_with_relations(self, id_tenant: int, id_triagem: int) -> Optional[TriagemAuditiva]:
        return self.db.query(TriagemAuditiva).options(
            joinedload(TriagemAuditiva.exame_relacionado),
            joinedload(TriagemAuditiva.encaminhamento_gerado),
            joinedload(TriagemAuditiva.triagem_original),
        ).filter(
            TriagemAuditiva.id_tenant == id_tenant,
            TriagemAuditiva.id_triagem == id_triagem,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[TriagemAuditiva]:
        return self.db.query(TriagemAuditiva).filter(
            TriagemAuditiva.id_tenant == id_tenant,
            TriagemAuditiva.id_paciente == id_paciente,
            TriagemAuditiva.fl_ativo == fl_ativo,
        ).order_by(desc(TriagemAuditiva.dt_triagem)).all()

    def update(self, triagem: TriagemAuditiva, data: TriagemUpdate) -> TriagemAuditiva:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(triagem, field, value)
        triagem.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return triagem

    def corrigir(self, triagem_original: TriagemAuditiva, id_usuario: int, data: TriagemCorrecao) -> TriagemAuditiva:
        """Cria uma nova versão da triagem como correção."""
        triagem = TriagemAuditiva(
            id_tenant=triagem_original.id_tenant,
            id_paciente=triagem_original.id_paciente,
            id_usuario=id_usuario,
            dt_triagem=datetime.utcnow(),
            ds_tipo=data.ds_tipo or triagem_original.ds_tipo,
            ds_motivo=data.ds_motivo if data.ds_motivo is not None else triagem_original.ds_motivo,
            ds_procedimento=data.ds_procedimento if data.ds_procedimento is not None else triagem_original.ds_procedimento,
            id_equipamento=data.id_equipamento if data.id_equipamento is not None else triagem_original.id_equipamento,
            ds_resultado=data.ds_resultado if data.ds_resultado is not None else triagem_original.ds_resultado,
            ds_resultado_global=data.ds_resultado_global if data.ds_resultado_global is not None else triagem_original.ds_resultado_global,
            ds_observacoes=data.ds_observacoes if data.ds_observacoes is not None else triagem_original.ds_observacoes,
            ds_status=data.ds_status or triagem_original.ds_status,
            id_exame_relacionado=data.id_exame_relacionado if data.id_exame_relacionado is not None else triagem_original.id_exame_relacionado,
            id_encaminhamento_gerado=data.id_encaminhamento_gerado if data.id_encaminhamento_gerado is not None else triagem_original.id_encaminhamento_gerado,
            id_triagem_original=triagem_original.id_triagem,
            ds_motivo_correcao=data.ds_motivo_correcao,
        )
        self.db.add(triagem)
        # Marcar original como corrigida
        triagem_original.ds_status = StatusTriagem.CORRIGIDA
        triagem_original.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return triagem

    def delete(self, triagem: TriagemAuditiva) -> None:
        triagem.fl_ativo = 0
        triagem.dt_atualizacao = datetime.utcnow()
        self.db.flush()