# app/api/v1/trabalhadores.py
"""Trabalhadores das empresas clientes (SST — Fase 1).

Toda rota exige usuário autenticado do tenant; escrita exige perfil
diferente de CONSULTA. O CPF é único por tenant e a empresa informada
precisa pertencer ao mesmo tenant.
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional

from app.dependencies import get_db, get_current_user, require_escrita, get_current_tenant
from app.db.models import User, Tenant
from app.db.repositories import trabalhador as repo
from app.db.repositories import empresa as repo_empresa
from app.schemas.trabalhador import TrabalhadorCreate, TrabalhadorUpdate, TrabalhadorResponse

router = APIRouter(prefix="/trabalhadores", tags=["Trabalhadores (SST)"])


def _exigir_empresa_do_tenant(db: Session, id_empresa: int, id_tenant: int):
    empresa = repo_empresa.get_by_id(db, id_empresa, id_tenant)
    if not empresa:
        raise HTTPException(status_code=404, detail="Empresa não encontrada.")
    return empresa


@router.get("", response_model=list[TrabalhadorResponse])
def listar_trabalhadores(
    id_empresa: Optional[int] = Query(None),
    busca: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    if id_empresa is not None:
        _exigir_empresa_do_tenant(db, id_empresa, current_tenant.id_tenant)
    return repo.listar(db, current_tenant.id_tenant, id_empresa, busca)


@router.get("/{id_trabalhador}", response_model=TrabalhadorResponse)
def buscar_trabalhador(
    id_trabalhador: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    trabalhador = repo.get_by_id(db, id_trabalhador, current_tenant.id_tenant)
    if not trabalhador:
        raise HTTPException(status_code=404, detail="Trabalhador não encontrado.")
    return trabalhador


@router.post("", response_model=TrabalhadorResponse, status_code=status.HTTP_201_CREATED)
def criar_trabalhador(
    payload: TrabalhadorCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    _exigir_empresa_do_tenant(db, payload.id_empresa, current_tenant.id_tenant)
    if repo.get_by_cpf(db, payload.ds_cpf, current_tenant.id_tenant):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe um trabalhador com este CPF.",
        )
    return repo.criar(db, payload, current_tenant.id_tenant)


@router.put("/{id_trabalhador}", response_model=TrabalhadorResponse)
def atualizar_trabalhador(
    id_trabalhador: int,
    payload: TrabalhadorUpdate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    trabalhador = repo.get_by_id(db, id_trabalhador, current_tenant.id_tenant)
    if not trabalhador:
        raise HTTPException(status_code=404, detail="Trabalhador não encontrado.")
    if payload.id_empresa is not None:
        _exigir_empresa_do_tenant(db, payload.id_empresa, current_tenant.id_tenant)
    if payload.ds_cpf and payload.ds_cpf != trabalhador.ds_cpf:
        outro = repo.get_by_cpf(db, payload.ds_cpf, current_tenant.id_tenant)
        if outro and outro.id_trabalhador != id_trabalhador:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Já existe um trabalhador com este CPF.",
            )
    return repo.atualizar(db, trabalhador, payload)


@router.delete("/{id_trabalhador}", response_model=TrabalhadorResponse)
def desativar_trabalhador(
    id_trabalhador: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    trabalhador = repo.get_by_id(db, id_trabalhador, current_tenant.id_tenant)
    if not trabalhador:
        raise HTTPException(status_code=404, detail="Trabalhador não encontrado.")
    return repo.desativar(db, trabalhador)
