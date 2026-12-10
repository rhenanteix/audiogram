"""Repository para Contato / Lead da Landing Page."""
from datetime import datetime
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.db.models import Contato
from app.schemas.contato import ContatoCreate


class ContatoRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, data: ContatoCreate) -> Contato:
        contato = Contato(
            nm_primeiro_nome=data.nm_primeiro_nome,
            nm_sobrenome=data.nm_sobrenome,
            ds_email=data.ds_email,
            ds_empresa=data.ds_empresa,
            ds_tamanho_empresa=data.ds_tamanho_empresa,
            ds_observacao=data.ds_observacao,
        )
        self.db.add(contato)
        self.db.flush()
        return contato

    def list(self, fl_ativo: int = 1) -> List[Contato]:
        return (
            self.db.query(Contato)
            .filter(Contato.fl_ativo == fl_ativo)
            .order_by(desc(Contato.dt_criacao))
            .all()
        )

    def get_by_id(self, id_contato: int) -> Optional[Contato]:
        return self.db.query(Contato).filter(Contato.id_contato == id_contato).first()
