"""Repository para Imitanciometria."""
from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc, and_
from app.db.models import Imitanciometria, ImitanciometriaMedida, TipoImitanciometria
from app.schemas.imitanciometria import ImitanciometriaCreate, ImitanciometriaUpdate, ImitanciometriaCorrecao, ImitanciometriaMedidaCreate


class ImitanciometriaRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, id_tenant: int, id_paciente: int, id_usuario: int, data: ImitanciometriaCreate) -> Imitanciometria:
        imit = Imitanciometria(
            id_tenant=id_tenant,
            id_paciente=id_paciente,
            id_usuario=id_usuario,
            id_equipamento=data.id_equipamento,
            ds_calibracao=data.ds_calibracao,
            ds_tipo=data.ds_tipo,
            ds_condicao_meato_od=data.ds_condicao_meato_od,
            ds_condicao_meato_oe=data.ds_condicao_meato_oe,
            ds_observacoes=data.ds_observacoes,
            id_triagem_relacionada=data.id_triagem_relacionada,
            id_exame_relacionado=data.id_exame_relacionado,
            ds_status="RASCUNHO",
        )
        self.db.add(imit)
        self.db.flush()

        # Criar medidas
        for medida_data in data.medidas:
            medida = ImitanciometriaMedida(
                id_imitanciometria=imit.id_imitanciometria,
                id_tenant=id_tenant,
                ds_tipo_avaliacao=medida_data.ds_tipo_avaliacao,
                ds_lateralidade=medida_data.ds_lateralidade,
                nr_pressao_pico=medida_data.nr_pressao_pico,
                nr_compliance=medida_data.nr_compliance,
                nr_volume_equivalente=medida_data.nr_volume_equivalente,
                nr_gradiente=medida_data.nr_gradiente,
                ds_classificacao_curva=medida_data.ds_classificacao_curva,
                nr_frequencia=medida_data.nr_frequencia,
                nr_nivel_db=medida_data.nr_nivel_db,
                ds_tipo_reflexo=medida_data.ds_tipo_reflexo,
                ds_estado=medida_data.ds_estado,
                ds_observacoes=medida_data.ds_observacoes,
            )
            self.db.add(medida)

        self.db.flush()
        return imit

    def get_by_id(self, id_tenant: int, id_imitanciometria: int) -> Optional[Imitanciometria]:
        return self.db.query(Imitanciometria).filter(
            Imitanciometria.id_tenant == id_tenant,
            Imitanciometria.id_imitanciometria == id_imitanciometria,
        ).first()

    def get_by_id_with_medidas(self, id_tenant: int, id_imitanciometria: int) -> Optional[Imitanciometria]:
        return self.db.query(Imitanciometria).options(
            joinedload(Imitanciometria.medidas),
            joinedload(Imitanciometria.triagem_relacionada),
            joinedload(Imitanciometria.exame_relacionado),
        ).filter(
            Imitanciometria.id_tenant == id_tenant,
            Imitanciometria.id_imitanciometria == id_imitanciometria,
        ).first()

    def list_by_paciente(self, id_tenant: int, id_paciente: int, fl_ativo: int = 1) -> List[Imitanciometria]:
        return self.db.query(Imitanciometria).filter(
            Imitanciometria.id_tenant == id_tenant,
            Imitanciometria.id_paciente == id_paciente,
            Imitanciometria.fl_ativo == fl_ativo,
        ).order_by(desc(Imitanciometria.dt_imitanciometria)).all()

    def update(self, imit: Imitanciometria, data: ImitanciometriaUpdate) -> Imitanciometria:
        update_data = data.model_dump(exclude_unset=True, exclude={"medidas"})
        for field, value in update_data.items():
            setattr(imit, field, value)

        # Atualizar medidas se fornecidas
        if data.medidas is not None:
            # Remover medidas existentes
            self.db.query(ImitanciometriaMedida).filter(
                ImitanciometriaMedida.id_imitanciometria == imit.id_imitanciometria
            ).delete()
            # Criar novas medidas
            for medida_data in data.medidas:
                medida = ImitanciometriaMedida(
                    id_imitanciometria=imit.id_imitanciometria,
                    id_tenant=imit.id_tenant,
                    ds_tipo_avaliacao=medida_data.ds_tipo_avaliacao,
                    ds_lateralidade=medida_data.ds_lateralidade,
                    nr_pressao_pico=medida_data.nr_pressao_pico,
                    nr_compliance=medida_data.nr_compliance,
                    nr_volume_equivalente=medida_data.nr_volume_equivalente,
                    nr_gradiente=medida_data.nr_gradiente,
                    ds_classificacao_curva=medida_data.ds_classificacao_curva,
                    nr_frequencia=medida_data.nr_frequencia,
                    nr_nivel_db=medida_data.nr_nivel_db,
                    ds_tipo_reflexo=medida_data.ds_tipo_reflexo,
                    ds_estado=medida_data.ds_estado,
                    ds_observacoes=medida_data.ds_observacoes,
                )
                self.db.add(medida)

        imit.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return imit

    def corrigir(self, imit_original: Imitanciometria, id_usuario: int, data: ImitanciometriaCorrecao) -> Imitanciometria:
        """Cria uma nova versão da imitanciometria como correção."""
        imit = Imitanciometria(
            id_tenant=imit_original.id_tenant,
            id_paciente=imit_original.id_paciente,
            id_usuario=id_usuario,
            dt_imitanciometria=datetime.utcnow(),
            id_equipamento=data.id_equipamento if data.id_equipamento is not None else imit_original.id_equipamento,
            ds_calibracao=data.ds_calibracao if data.ds_calibracao is not None else imit_original.ds_calibracao,
            ds_tipo=data.ds_tipo or imit_original.ds_tipo,
            ds_condicao_meato_od=data.ds_condicao_meato_od if data.ds_condicao_meato_od is not None else imit_original.ds_condicao_meato_od,
            ds_condicao_meato_oe=data.ds_condicao_meato_oe if data.ds_condicao_meato_oe is not None else imit_original.ds_condicao_meato_oe,
            ds_observacoes=data.ds_observacoes if data.ds_observacoes is not None else imit_original.ds_observacoes,
            ds_status=data.ds_status or imit_original.ds_status,
            id_triagem_relacionada=data.id_triagem_relacionada if data.id_triagem_relacionada is not None else imit_original.id_triagem_relacionada,
            id_exame_relacionado=data.id_exame_relacionado if data.id_exame_relacionado is not None else imit_original.id_exame_relacionado,
            id_imitanciometria_original=imit_original.id_imitanciometria,
            ds_motivo_correcao=data.ds_motivo_correcao,
        )
        self.db.add(imit)
        self.db.flush()

        # Copiar medidas da original se não fornecidas novas
        medidas_source = data.medidas if data.medidas is not None else [
            type('obj', (object,), {
                'ds_tipo_avaliacao': m.ds_tipo_avaliacao,
                'ds_lateralidade': m.ds_lateralidade,
                'nr_pressao_pico': m.nr_pressao_pico,
                'nr_compliance': m.nr_compliance,
                'nr_volume_equivalente': m.nr_volume_equivalente,
                'nr_gradiente': m.nr_gradiente,
                'ds_classificacao_curva': m.ds_classificacao_curva,
                'nr_frequencia': m.nr_frequencia,
                'nr_nivel_db': m.nr_nivel_db,
                'ds_tipo_reflexo': m.ds_tipo_reflexo,
                'ds_estado': m.ds_estado,
                'ds_observacoes': m.ds_observacoes,
            }) for m in imit_original.medidas
        ]

        for medida_data in medidas_source:
            medida = ImitanciometriaMedida(
                id_imitanciometria=imit.id_imitanciometria,
                id_tenant=imit.id_tenant,
                ds_tipo_avaliacao=medida_data.ds_tipo_avaliacao,
                ds_lateralidade=medida_data.ds_lateralidade,
                nr_pressao_pico=medida_data.nr_pressao_pico,
                nr_compliance=medida_data.nr_compliance,
                nr_volume_equivalente=medida_data.nr_volume_equivalente,
                nr_gradiente=medida_data.nr_gradiente,
                ds_classificacao_curva=medida_data.ds_classificacao_curva,
                nr_frequencia=medida_data.nr_frequencia,
                nr_nivel_db=medida_data.nr_nivel_db,
                ds_tipo_reflexo=medida_data.ds_tipo_reflexo,
                ds_estado=medida_data.ds_estado,
                ds_observacoes=medida_data.ds_observacoes,
            )
            self.db.add(medida)

        # Marcar original como corrigida
        imit_original.ds_status = "CORRIGIDA"
        imit_original.dt_atualizacao = datetime.utcnow()
        self.db.flush()
        return imit

    def delete(self, imit: Imitanciometria) -> None:
        imit.fl_ativo = 0
        imit.dt_atualizacao = datetime.utcnow()
        self.db.flush()