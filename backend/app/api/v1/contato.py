"""API routes para Contato / Lead da Landing Page."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_db
from app.db.repositories.contato import ContatoRepository
from app.schemas.contato import ContatoCreate, ContatoResponse

router = APIRouter(prefix="/contato", tags=["Contato / Lead"])


@router.post("", response_model=ContatoResponse, status_code=status.HTTP_201_CREATED)
def criar_contato(
    data: ContatoCreate,
    db: Session = Depends(get_db),
):
    """Recebe uma mensagem de contato da landing page e salva no banco."""
    try:
        repo = ContatoRepository(db)
        contato = repo.create(data)
        db.commit()
        db.refresh(contato)
        return contato
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erro ao salvar contato: {str(exc)}")
