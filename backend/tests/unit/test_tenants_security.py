"""Testes de segurança: auto-registro e endpoints de tenants.

Cobre as 2 falhas altas da validação 2026-12-05:
1. POST /auth/register aceitava ds_perfil do cliente (virava ADMIN).
2. GET/POST/PATCH /tenants não exigiam autenticação.
"""
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.dependencies import get_current_user
from app.db.models import User


@pytest.fixture
def set_auth():
    """Define o usuário autenticado da requisição (via override)."""

    def _set(is_admin=True, id_tenant=1):
        def _user():
            return User(
                id_usuario=1,
                id_tenant=id_tenant,
                nm_login="admin",
                nm_usuario="Admin",
                ds_email="admin@test.com",
                ds_perfil="ADMIN" if is_admin else "OPERADOR",
                fl_ativo=1,
            )

        app.dependency_overrides[get_current_user] = _user

    yield _set
    app.dependency_overrides.pop(get_current_user, None)


class TestRegisterForcaOperador:
    def test_register_ignora_perfil_admin_enviado(
        self, client: TestClient, test_user_data
    ):
        """Mesmo pedindo ADMIN, o auto-registro cria OPERADOR."""
        payload = {**test_user_data, "ds_perfil": "ADMIN"}
        response = client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 201, response.text
        assert response.json()["ds_perfil"] == "OPERADOR"

    def test_register_ignora_perfil_supervisor_enviado(
        self, client: TestClient, test_user_data
    ):
        payload = {**test_user_data, "ds_perfil": "SUPERVISOR"}
        response = client.post("/api/v1/auth/register", json=payload)
        assert response.status_code == 201, response.text
        assert response.json()["ds_perfil"] == "OPERADOR"


class TestTenantsExigemAdmin:
    def test_list_tenants_sem_auth_retorna_401(self, client: TestClient):
        response = client.get("/api/v1/tenants")
        assert response.status_code == 401, response.text

    def test_list_tenants_operador_retorna_403(
        self, client: TestClient, set_auth, test_tenant_id
    ):
        set_auth(is_admin=False, id_tenant=test_tenant_id)
        response = client.get("/api/v1/tenants")
        assert response.status_code == 403, response.text

    def test_list_tenants_admin_ve_so_o_proprio(
        self, client: TestClient, set_auth, test_tenant_id
    ):
        set_auth(is_admin=True, id_tenant=test_tenant_id)
        response = client.get("/api/v1/tenants")
        assert response.status_code == 200, response.text
        data = response.json()
        assert len(data) == 1
        assert data[0]["id_tenant"] == test_tenant_id

    def test_create_tenant_sem_auth_retorna_401(self, client: TestClient):
        response = client.post(
            "/api/v1/tenants",
            json={"slug": "outra", "nm_razao_social": "Outra Clínica"},
        )
        assert response.status_code == 401, response.text

    def test_create_tenant_operador_retorna_403(
        self, client: TestClient, set_auth, test_tenant_id
    ):
        set_auth(is_admin=False, id_tenant=test_tenant_id)
        response = client.post(
            "/api/v1/tenants",
            json={"slug": "outra", "nm_razao_social": "Outra Clínica"},
        )
        assert response.status_code == 403, response.text

    def test_patch_outro_tenant_retorna_403(
        self, client: TestClient, set_auth, test_tenant_id
    ):
        set_auth(is_admin=True, id_tenant=test_tenant_id)
        response = client.patch(
            f"/api/v1/tenants/{test_tenant_id + 999}",
            json={"nm_fantasia": "Invadida"},
        )
        assert response.status_code == 403, response.text

    def test_patch_proprio_tenant_ok(
        self, client: TestClient, set_auth, test_tenant_id
    ):
        set_auth(is_admin=True, id_tenant=test_tenant_id)
        response = client.patch(
            f"/api/v1/tenants/{test_tenant_id}",
            json={"nm_fantasia": "Clínica Nova"},
        )
        assert response.status_code == 200, response.text
        assert response.json()["nm_fantasia"] == "Clínica Nova"
