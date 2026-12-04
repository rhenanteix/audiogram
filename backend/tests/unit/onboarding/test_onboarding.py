# tests/unit/onboarding/test_onboarding.py
from app.core.security import hash_password
from app.db.models import Tenant, User


def _make_tenant_with_user(db, slug: str, email: str, login: str) -> User:
    tenant = Tenant(slug=slug, nm_razao_social=slug, nm_fantasia=slug, fl_ativo=1)
    db.add(tenant)
    db.flush()
    user = User(
        id_tenant=tenant.id_tenant,
        nm_login=login,
        nm_usuario=login,
        ds_email=email,
        ds_senha_hash=hash_password("senha12345"),
        ds_perfil="ADMIN",
        fl_ativo=1,
        fl_troca_senha=0,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def test_onboarding_bootstrap_creates_tenant_and_token(client, db_session):
    # Banco vazio (Community) permite o bootstrap do primeiro tenant.
    resp = client.post(
        "/api/v1/onboarding/register",
        json={
            "nm_clinica": "Clínica Nova",
            "nm_usuario": "Ana",
            "ds_email": "ana@nova.com",
            "ds_senha": "senha12345",
        },
    )
    assert resp.status_code == 201, resp.text
    data = resp.json()
    assert data["tenant_slug"] == "clinica-nova"
    assert data["access_token"]
    assert data["user"]["ds_perfil"] == "ADMIN"
    assert data["user"]["ds_email"] == "ana@nova.com"


def test_onboarding_blocked_when_tenant_exists(client, db_session):
    # Já existe um tenant (single-tenant Community) -> onboarding bloqueado.
    _make_tenant_with_user(db_session, "clinica", "admin@clinica.com", "admin")

    resp = client.post(
        "/api/v1/onboarding/register",
        json={
            "nm_clinica": "Outra",
            "nm_usuario": "Bia",
            "ds_email": "bia@outra.com",
            "ds_senha": "senha12345",
        },
    )
    assert resp.status_code == 403
    assert "single-tenant" in resp.json()["detail"].lower()


def test_onboarding_rejects_short_password(client, db_session):
    resp = client.post(
        "/api/v1/onboarding/register",
        json={
            "nm_clinica": "X",
            "nm_usuario": "X",
            "ds_email": "x@x.com",
            "ds_senha": "curta",
        },
    )
    assert resp.status_code == 422


def test_token_from_other_tenant_is_rejected(client, db_session):
    # Token do tenant A não pode ser usado com X-Tenant-ID do tenant B.
    user_a = _make_tenant_with_user(db_session, "tenant-a", "a@a.com", "usera")
    _make_tenant_with_user(db_session, "tenant-b", "b@b.com", "userb")

    token_resp = client.post(
        "/api/v1/auth/token",
        data={"username": "usera", "password": "senha12345"},
        headers={"X-Tenant-ID": "tenant-a"},
    )
    assert token_resp.status_code == 200
    token = token_resp.json()["access_token"]

    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}", "X-Tenant-ID": "tenant-b"},
    )
    assert me.status_code == 401

    me_ok = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}", "X-Tenant-ID": "tenant-a"},
    )
    assert me_ok.status_code == 200
    assert me_ok.json()["id_usuario"] == user_a.id_usuario