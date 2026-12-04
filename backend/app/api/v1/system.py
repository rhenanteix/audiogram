# app/api/v1/system.py
from fastapi import APIRouter

from app.core.licensing import license_info

router = APIRouter(prefix="/system", tags=["System (Licensing)"])


@router.get("/features")
def get_features():
    """Retorna as features ativas e o plano atual para o frontend adaptar a UI."""
    return license_info()