"""Repositories para Fase 3 — Reabilitação Auditiva e Aparelhos."""
from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc, and_

from app.db.models import (
    DispositivoAuditivo,
    HistoricoStatusDispositivo,
    RegistroAdaptacao,
    AjusteDispositivo,
    DevolucaoDispositivo,
    AcompanhamentoSubjetivo,
    Questionario,
    AplicacaoQuestionario,
    RespostaQuestionario,
    RevisaoAcompanhamento,
    StatusDispositivo,
    StatusRevisao,
    Paciente,
)


class DispositivoRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_usuario: int,
        data,
    ) -> DispositivoAuditivo:
        dispositivo = DispositivoAuditivo(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_usuario=id_usuario,
            ds_fabricante=data.ds_fabricante,
            ds_modelo=data.ds_modelo,
            ds_tipo=data.ds_tipo,
            ds_lateralidade=data.ds_lateralidade,
            ds_numero_serie=data.ds_numero_serie,
            ds_identificador_interno=data.ds_identificador_interno,
            ds_estilo_tecnologia=data.ds_estilo_tecnologia,
            ds_canal_configuracao=data.ds_canal_configuracao,
            dt_prescricao=data.dt_prescricao,
            dt_entrega=data.dt_entrega,
            dt_inicio_uso=data.dt_inicio_uso,
            ds_status=data.ds_status,
            ds_observacoes=data.ds_observacoes,
            ds_tipo_origem=data.ds_tipo_origem.value if data.ds_tipo_origem else None,
            id_origem=data.id_origem,
            fl_ativo=1,
        )
        self.db.add(dispositivo)
        self.db.flush()

        # Histórico inicial de status
        self._registra_historico_status(
            dispositivo.id_dispositivo,
            id_tenant,
            id_usuario,
            None,
            data.ds_status,
            "Registro inicial do dispositivo.",
        )
        return dispositivo

    def get_by_id(self, id_tenant: int, id_dispositivo: int) -> Optional[DispositivoAuditivo]:
        return self.db.query(DispositivoAuditivo).filter(
            DispositivoAuditivo.id_tenant == id_tenant,
            DispositivoAuditivo.id_dispositivo == id_dispositivo,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[DispositivoAuditivo]:
        return self.db.query(DispositivoAuditivo).filter(
            DispositivoAuditivo.id_tenant == id_tenant,
            DispositivoAuditivo.id_paciente == id_paciente,
            DispositivoAuditivo.fl_ativo == fl_ativo,
        ).order_by(desc(DispositivoAuditivo.dt_criacao)).all()

    def update(self, dispositivo: DispositivoAuditivo, data) -> DispositivoAuditivo:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(dispositivo, field, value)
        dispositivo.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return dispositivo

    def altera_status(
        self,
        dispositivo: DispositivoAuditivo,
        novo_status: StatusDispositivo,
        id_usuario: int,
        id_tenant: int,
        observacao: Optional[str] = None,
    ) -> DispositivoAuditivo:
        status_anterior = dispositivo.ds_status
        dispositivo.ds_status = novo_status
        dispositivo.dt_atualizacao = datetime.utcnow()
        self.db.flush()

        self._registra_historico_status(
            dispositivo.id_dispositivo,
            id_tenant,
            id_usuario,
            status_anterior.value if hasattr(status_anterior, 'value') else str(status_anterior),
            novo_status.value if hasattr(novo_status, 'value') else str(novo_status),
            observacao,
        )
        return dispositivo

    def _registra_historico_status(
        self,
        id_dispositivo: int,
        id_tenant: int,
        id_usuario: int,
        status_anterior: Optional[str],
        status_novo: str,
        observacao: Optional[str],
    ) -> None:
        historico = HistoricoStatusDispositivo(
            id_dispositivo=id_dispositivo,
            id_tenant=id_tenant,
            id_usuario=id_usuario,
            ds_status_anterior=status_anterior,
            ds_status_novo=status_novo,
            ds_observacao=observacao,
        )
        self.db.add(historico)
        self.db.flush()

    def delete(self, dispositivo: DispositivoAuditivo) -> None:
        dispositivo.fl_ativo = 0
        dispositivo.dt_atualizacao = datetime.utcnow()
        self.db.flush()


class AdaptacaoRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_dispositivo: int,
        id_usuario: int,
        data,
    ) -> RegistroAdaptacao:
        adaptacao = RegistroAdaptacao(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_dispositivo=id_dispositivo,
            id_usuario=id_usuario,
            ds_procedimento=data.ds_procedimento,
            ds_configuracao_utilizada=data.ds_configuracao_utilizada,
            ds_ouvido_direito=data.ds_ouvido_direito,
            ds_ouvido_esquerdo=data.ds_ouvido_esquerdo,
            ds_orientacao_entregue=data.ds_orientacao_entregue,
            ds_experiencia_inicial=data.ds_experiencia_inicial,
            ds_status=data.ds_status or "EM_ANDAMENTO",
            ds_observacoes=data.ds_observacoes,
            ds_tipo_origem=data.ds_tipo_origem.value if data.ds_tipo_origem else None,
            id_origem=data.id_origem,
        )
        self.db.add(adaptacao)
        self.db.flush()
        return adaptacao

    def get_by_id(self, id_tenant: int, id_adaptacao: int) -> Optional[RegistroAdaptacao]:
        return self.db.query(RegistroAdaptacao).filter(
            RegistroAdaptacao.id_tenant == id_tenant,
            RegistroAdaptacao.id_adaptacao == id_adaptacao,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[RegistroAdaptacao]:
        return self.db.query(RegistroAdaptacao).filter(
            RegistroAdaptacao.id_tenant == id_tenant,
            RegistroAdaptacao.id_paciente == id_paciente,
            RegistroAdaptacao.fl_ativo == fl_ativo,
        ).order_by(desc(RegistroAdaptacao.dt_adaptacao)).all()

    def update(self, adaptacao: RegistroAdaptacao, data) -> RegistroAdaptacao:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(adaptacao, field, value)
        adaptacao.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return adaptacao

    def delete(self, adaptacao: RegistroAdaptacao) -> None:
        adaptacao.fl_ativo = 0
        adaptacao.dt_atualizacao = datetime.utcnow()
        self.db.flush()


class AjusteRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_dispositivo: int,
        id_usuario: int,
        data,
    ) -> AjusteDispositivo:
        ajuste = AjusteDispositivo(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_dispositivo=id_dispositivo,
            id_usuario=id_usuario,
            ds_motivo=data.ds_motivo,
            ds_contexto=data.ds_contexto,
            ds_orelha=data.ds_orelha,
            ds_alteracao_realizada=data.ds_alteracao_realizada,
            ds_resultado_observado=data.ds_resultado_observado,
            ds_orientacao_fornecida=data.ds_orientacao_fornecida,
            dt_proximo_acompanhamento=data.dt_proximo_acompanhamento,
            ds_status=data.ds_status or "REALIZADO",
            ds_observacoes=data.ds_observacoes,
        )
        self.db.add(ajuste)
        self.db.flush()
        return ajuste

    def get_by_id(self, id_tenant: int, id_ajuste: int) -> Optional[AjusteDispositivo]:
        return self.db.query(AjusteDispositivo).filter(
            AjusteDispositivo.id_tenant == id_tenant,
            AjusteDispositivo.id_ajuste == id_ajuste,
        ).first()

    def list_by_dispositivo(self, id_tenant: int, id_dispositivo: int, fl_ativo: int = 1) -> List[AjusteDispositivo]:
        return self.db.query(AjusteDispositivo).filter(
            AjusteDispositivo.id_tenant == id_tenant,
            AjusteDispositivo.id_dispositivo == id_dispositivo,
            AjusteDispositivo.fl_ativo == fl_ativo,
        ).order_by(desc(AjusteDispositivo.dt_ajuste)).all()

    def delete(self, ajuste: AjusteDispositivo) -> None:
        ajuste.fl_ativo = 0
        ajuste.dt_atualizacao = datetime.utcnow()
        self.db.flush()


class DevolucaoRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_dispositivo: int,
        id_usuario: int,
        data,
    ) -> DevolucaoDispositivo:
        devolucao = DevolucaoDispositivo(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_dispositivo=id_dispositivo,
            id_usuario=id_usuario,
            ds_motivo=data.ds_motivo,
            ds_pessoa_recebeu=data.ds_pessoa_recebeu,
            ds_estado_dispositivo=data.ds_estado_dispositivo,
            ds_condicao_observada=data.ds_condicao_observada,
            ds_destino_registrado=data.ds_destino_registrado,
            ds_status=data.ds_status or "REGISTRADA",
            ds_observacoes=data.ds_observacoes,
        )
        self.db.add(devolucao)
        self.db.flush()
        return devolucao

    def get_by_id(self, id_tenant: int, id_devolucao: int) -> Optional[DevolucaoDispositivo]:
        return self.db.query(DevolucaoDispositivo).filter(
            DevolucaoDispositivo.id_tenant == id_tenant,
            DevolucaoDispositivo.id_devolucao == id_devolucao,
        ).first()

    def delete(self, devolucao: DevolucaoDispositivo) -> None:
        devolucao.fl_ativo = 0
        devolucao.dt_atualizacao = datetime.utcnow()
        self.db.flush()


class AcompanhamentoSubjetivoRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_usuario: int,
        data,
    ) -> AcompanhamentoSubjetivo:
        acompanhamento = AcompanhamentoSubjetivo(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_dispositivo=data.id_dispositivo,
            id_usuario=id_usuario,
            dt_acompanhamento=datetime.utcnow(),
            ds_tipo=data.ds_tipo,
            ds_resposta=data.ds_resposta,
            ds_status=data.ds_status or "REGISTRADO",
            ds_observacoes=data.ds_observacoes,
        )
        self.db.add(acompanhamento)
        self.db.flush()
        return acompanhamento

    def get_by_id(self, id_tenant: int, id_acompanhamento: int) -> Optional[AcompanhamentoSubjetivo]:
        return self.db.query(AcompanhamentoSubjetivo).filter(
            AcompanhamentoSubjetivo.id_tenant == id_tenant,
            AcompanhamentoSubjetivo.id_acompanhamento == id_acompanhamento,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[AcompanhamentoSubjetivo]:
        return self.db.query(AcompanhamentoSubjetivo).filter(
            AcompanhamentoSubjetivo.id_tenant == id_tenant,
            AcompanhamentoSubjetivo.id_paciente == id_paciente,
            AcompanhamentoSubjetivo.fl_ativo == fl_ativo,
        ).order_by(desc(AcompanhamentoSubjetivo.dt_acompanhamento)).all()

    def update(self, acompanhamento: AcompanhamentoSubjetivo, data) -> AcompanhamentoSubjetivo:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(acompanhamento, field, value)
        acompanhamento.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return acompanhamento

    def delete(self, acompanhamento: AcompanhamentoSubjetivo) -> None:
        acompanhamento.fl_ativo = 0
        acompanhamento.dt_atualizacao = datetime.utcnow()
        self.db.flush()


class QuestionarioRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_usuario: int,
        data,
    ) -> Questionario:
        questionario = Questionario(
            id_tenant=id_tenant,
            id_usuario=id_usuario,
            nm_questionario=data.nm_questionario,
            ds_versao=data.ds_versao,
            ds_escala=data.ds_escala,
            ds_instrucoes=data.ds_instrucoes,
        )
        self.db.add(questionario)
        self.db.flush()
        return questionario

    def get_by_id(self, id_tenant: int, id_questionario: int) -> Optional[Questionario]:
        return self.db.query(Questionario).filter(
            Questionario.id_tenant == id_tenant,
            Questionario.id_questionario == id_questionario,
        ).first()

    def list(self, id_tenant: int, fl_ativo: int = 1) -> List[Questionario]:
        return self.db.query(Questionario).filter(
            Questionario.id_tenant == id_tenant,
            Questionario.fl_ativo == fl_ativo,
        ).order_by(desc(Questionario.dt_criacao)).all()


class AplicacaoQuestionarioRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_usuario: int,
        data,
    ) -> AplicacaoQuestionario:
        aplicacao = AplicacaoQuestionario(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_dispositivo=data.id_dispositivo,
            id_questionario=data.id_questionario,
            id_usuario=id_usuario,
            ds_status=data.ds_status or "APLICADO",
            ds_observacoes=data.ds_observacoes,
        )
        self.db.add(aplicacao)
        self.db.flush()
        return aplicacao

    def get_by_id(self, id_tenant: int, id_aplicacao: int) -> Optional[AplicacaoQuestionario]:
        return self.db.query(AplicacaoQuestionario).filter(
            AplicacaoQuestionario.id_tenant == id_tenant,
            AplicacaoQuestionario.id_aplicacao == id_aplicacao,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[AplicacaoQuestionario]:
        return self.db.query(AplicacaoQuestionario).filter(
            AplicacaoQuestionario.id_tenant == id_tenant,
            AplicacaoQuestionario.id_paciente == id_paciente,
            AplicacaoQuestionario.fl_ativo == fl_ativo,
        ).order_by(desc(AplicacaoQuestionario.dt_aplicacao)).all()


class RespostaQuestionarioRepository:
    def __init__(self, db: Session):
        self.db = db

    def create_multi(
        self,
        id_aplicacao: int,
        id_tenant: int,
        respostas: List,
    ) -> List[RespostaQuestionario]:
        objetos = []
        for r in respostas:
            obj = RespostaQuestionario(
                id_aplicacao=id_aplicacao,
                id_tenant=id_tenant,
                ds_pergunta=r.ds_pergunta,
                ds_resposta=r.ds_resposta,
                nr_valor_numerico=r.nr_valor_numerico,
                ds_observacao=r.ds_observacao,
            )
            self.db.add(obj)
            objetos.append(obj)
        self.db.flush()
        return objetos

    def list_by_aplicacao(self, id_tenant: int, id_aplicacao: int) -> List[RespostaQuestionario]:
        return self.db.query(RespostaQuestionario).filter(
            RespostaQuestionario.id_tenant == id_tenant,
            RespostaQuestionario.id_aplicacao == id_aplicacao,
        ).order_by(RespostaQuestionario.dt_criacao).all()


class RevisaoRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self,
        id_tenant: int,
        id_paciente: int,
        id_usuario: int,
        data,
    ) -> RevisaoAcompanhamento:
        revisao = RevisaoAcompanhamento(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_dispositivo=data.id_dispositivo,
            id_usuario=id_usuario,
            dt_prevista=datetime.fromisoformat(data.dt_prevista) if data.dt_prevista else None,
            ds_motivo=data.ds_motivo,
            ds_origem_solicitacao=data.ds_origem_solicitacao,
            ds_status=data.ds_status,
            ds_observacoes=data.ds_observacoes,
            ds_registro_correspondente=data.ds_registro_correspondente,
        )
        self.db.add(revisao)
        self.db.flush()
        return revisao

    def get_by_id(self, id_tenant: int, id_revisao: int) -> Optional[RevisaoAcompanhamento]:
        return self.db.query(RevisaoAcompanhamento).filter(
            RevisaoAcompanhamento.id_tenant == id_tenant,
            RevisaoAcompanhamento.id_revisao == id_revisao,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[RevisaoAcompanhamento]:
        return self.db.query(RevisaoAcompanhamento).filter(
            RevisaoAcompanhamento.id_tenant == id_tenant,
            RevisaoAcompanhamento.id_paciente == id_paciente,
            RevisaoAcompanhamento.fl_ativo == fl_ativo,
        ).order_by(desc(RevisaoAcompanhamento.dt_prevista)).all()

    def update(self, revisao: RevisaoAcompanhamento, data) -> RevisaoAcompanhamento:
        update_data = data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(revisao, field, value)
        revisao.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return revisao

    def delete(self, revisao: RevisaoAcompanhamento) -> None:
        revisao.fl_ativo = 0
        revisao.dt_atualizacao = datetime.utcnow()
        self.db.flush()
