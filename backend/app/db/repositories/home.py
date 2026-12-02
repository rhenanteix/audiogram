# app/db/repositories/home.py
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime
from app.db.models import Exame


def get_home_stats(db: Session, id_usuario: int, id_tenant: int) -> dict:
    now = datetime.now()
    current_year = now.year
    current_month = now.month

    exames_usuario = db.query(Exame).filter(
        Exame.id_usuario == id_usuario,
        Exame.id_tenant == id_tenant,
    ).all()

    exames_realizados = sum(
        1 for e in exames_usuario
        if e.dt_exame and e.dt_exame.year == current_year and e.dt_exame.month == current_month
    )
    exames_pendentes = sum(1 for e in exames_usuario if e.ds_status != "FINALIZADO")

    return {
        "resumo_mes": {
            "exames_realizados": exames_realizados
        },
        "pendencias": {
            "exames_pendentes": exames_pendentes
        }
    }
