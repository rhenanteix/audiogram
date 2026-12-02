import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.dependencies import get_current_user, get_db
from app.db.models import User


def setup_auth_override(is_admin=True, id_tenant=1):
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


def teardown_auth_override():
    app.dependency_overrides.pop(get_current_user, None)
    app.dependency_overrides.pop(get_db, None)


class TestRegisterUser:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient, test_user_data):
        setup_auth_override(is_admin=True)
        yield
        teardown_auth_override()

    def test_register_user_success(self, client: TestClient, test_user_data):
        response = client.post("/api/v1/auth/register", json=test_user_data)
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["nm_login"] == test_user_data["nm_login"]
        assert data["ds_perfil"] == test_user_data["ds_perfil"]

    def test_register_user_duplicate_login(self, client: TestClient, test_user_data):
        client.post("/api/v1/auth/register", json=test_user_data)
        response = client.post("/api/v1/auth/register", json=test_user_data)
        assert response.status_code == 409, response.text
