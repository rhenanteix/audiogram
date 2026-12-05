# app/api/v1/empresas.py
"""Empresas clientes da clínica (SST — Fase 1).

Toda rota exige usuário autenticado do tenant (get_current_user +
get_current_tenant); escrita exige perfil diferente de CONSULTA. O CNPJ é
único por tenant.
"""
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional

from app.dependencies import get_db, get_current_user, require_escrita, get_current_tenant
from app.db.models import User, Tenant
from app.db.repositories import empresa as repo
from app.schemas.empresa import EmpresaCreate, EmpresaUpdate, EmpresaResponse

router = APIRouter(prefix="/empresas", tags=["Empresas (SST)"])


@router.get("", response_model=list[EmpresaResponse])
def listar_empresas(
    busca: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    return repo.listar(db, current_tenant.id_tenant, busca)


@router.get("/{id_empresa}", response_model=EmpresaResponse)
def buscar_empresa(
    id_empresa: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    empresa = repo.get_by_id(db, id_empresa, current_tenant.id_tenant)
    if not empresa:
        raise HTTPException(status_code=404, detail="Empresa não encontrada.")
    return empresa


@router.post("", response_model=EmpresaResponse, status_code=status.HTTP_201_CREATED)
def criar_empresa(
    payload: EmpresaCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    if payload.ds_cnpj and repo.get_by_cnpj(db, payload.ds_cnpj, current_tenant.id_tenant):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe uma empresa com este CNPJ.",
        )
    return repo.criar(db, payload, current_tenant.id_tenant)


@router.put("/{id_empresa}", response_model=EmpresaResponse)
def atualizar_empresa(
    id_empresa: int,
    payload: EmpresaUpdate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    empresa = repo.get_by_id(db, id_empresa, current_tenant.id_tenant)
    if not empresa:
        raise HTTPException(status_code=404, detail="Empresa não encontrada.")
    if payload.ds_cnpj and payload.ds_cnpj != empresa.ds_cnpj:
        outra = repo.get_by_cnpj(db, payload.ds_cnpj, current_tenant.id_tenant)
        if outra and outra.id_empresa != id_empresa:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Já existe uma empresa com este CNPJ.",
            )
    return repo.atualizar(db, empresa, payload)


@router.delete("/{id_empresa}", response_model=EmpresaResponse)
def desativar_empresa(
    id_empresa: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    empresa = repo.get_by_id(db, id_empresa, current_tenant.id_tenant)
    if not empresa:
        raise HTTPException(status_code=404, detail="Empresa não encontrada.")
    return repo.desativar(db, empresa)
