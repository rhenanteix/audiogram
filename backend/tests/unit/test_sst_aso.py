"""Testes de API das Fases 1 (ASO) — empresas, trabalhadores e ASO."""
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.dependencies import get_current_user
from app.db.models import Tenant, User


@pytest.fixture
def auth_admin(test_tenant_id):
    """Usuário ADMIN do tenant de teste (id 1, criado pelo seed)."""

    def _user():
        return User(
            id_usuario=1,
            id_tenant=test_tenant_id,
            nm_login="admin",
            nm_usuario="Admin",
            ds_email="admin@test.com",
            ds_perfil="ADMIN",
            fl_ativo=1,
        )

    app.dependency_overrides[get_current_user] = _user
    yield
    app.dependency_overrides.pop(get_current_user, None)


@pytest.fixture
def auth_consulta(test_tenant_id):
    def _user():
        return User(
            id_usuario=1,
            id_tenant=test_tenant_id,
            nm_login="consulta",
            nm_usuario="Consulta",
            ds_email="consulta@test.com",
            ds_perfil="CONSULTA",
            fl_ativo=1,
        )

    app.dependency_overrides[get_current_user] = _user
    yield
    app.dependency_overrides.pop(get_current_user, None)


@pytest.fixture
def empresa(client: TestClient, auth_admin, test_tenant_id):
    resp = client.post(
        "/api/v1/empresas",
        json={
            "nm_razao_social": "Indústria Exemplo SA",
            "nm_fantasia": "Ind. Exemplo",
            "ds_cnpj": "11222333000181",
            "nr_grau_risco": 2,
        },
    )
    assert resp.status_code == 201, resp.text
    return resp.json()


@pytest.fixture
def trabalhador(client: TestClient, auth_admin, empresa):
    resp = client.post(
        "/api/v1/trabalhadores",
        json={
            "id_empresa": empresa["id_empresa"],
            "nm_trabalhador": "João da Silva",
            "ds_cpf": "11144477735",
            "dt_nascimento": "1990-05-10",
            "ds_funcao": "Operador de máquinas",
            "ds_setor": "Produção",
            "dt_admissao": "2024-01-10",
        },
    )
    assert resp.status_code == 201, resp.text
    return resp.json()


def _criar_aso(client, trabalhador, **extra):
    payload = {
        "id_trabalhador": trabalhador["id_trabalhador"],
        "ds_tipo": "PERIODICO",
        "dt_aso": "2026-01-15",
    }
    payload.update(extra)
    return client.post("/api/v1/asos", json=payload)


class TestEmpresaTrabalhador:
    def test_criar_empresa_e_trabalhador(self, client, auth_admin, empresa, trabalhador):
        assert empresa["nr_grau_risco"] == 2
        assert trabalhador["ds_cpf"] == "11144477735"
        assert trabalhador["nm_trabalhador"] == "João da Silva"

    def test_cpf_invalido_rejeitado(self, client, auth_admin, empresa):
        resp = client.post(
            "/api/v1/trabalhadores",
            json={
                "id_empresa": empresa["id_empresa"],
                "nm_trabalhador": "Maria",
                "ds_cpf": "11111111111",
            },
        )
        assert resp.status_code == 422, resp.text

    def test_cpf_duplicado_no_tenant_rejeitado(self, client, auth_admin, empresa, trabalhador):
        resp = client.post(
            "/api/v1/trabalhadores",
            json={
                "id_empresa": empresa["id_empresa"],
                "nm_trabalhador": "Outro Nome",
                "ds_cpf": "11144477735",
            },
        )
        assert resp.status_code == 409, resp.text

    def test_cnpj_duplicado_no_tenant_rejeitado(self, client, auth_admin, empresa):
        resp = client.post(
            "/api/v1/empresas",
            json={"nm_razao_social": "Outra SA", "ds_cnpj": "11222333000181"},
        )
        assert resp.status_code == 409, resp.text

    def test_trabalhador_com_empresa_inexistente_rejeitado(self, client, auth_admin):
        resp = client.post(
            "/api/v1/trabalhadores",
            json={
                "id_empresa": 9999,
                "nm_trabalhador": "Fulano",
                "ds_cpf": "11144477735",
            },
        )
        assert resp.status_code == 404, resp.text

    def test_consulta_nao_cria_empresa(self, client, auth_consulta):
        resp = client.post(
            "/api/v1/empresas", json={"nm_razao_social": "X SA"}
        )
        assert resp.status_code == 403, resp.text

    def test_sem_auth_lista_empresas_401(self, client):
        assert client.get("/api/v1/empresas").status_code == 401


class TestASO:
    def test_criar_aso_calcula_validade_24_meses(self, client, auth_admin, trabalhador):
        resp = _criar_aso(client, trabalhador)
        assert resp.status_code == 201, resp.text
        data = resp.json()
        assert data["ds_status"] == "RASCUNHO"
        # Nascido em 1990 (35 anos em 2026), grau de risco 2 → bienal.
        assert data["dt_validade"] == "2028-01-15"
        assert data["nm_trabalhador"] == "João da Silva"

    def test_criar_aso_demissional_sem_validade(self, client, auth_admin, trabalhador):
        resp = _criar_aso(client, trabalhador, ds_tipo="DEMISSIONAL")
        assert resp.status_code == 201, resp.text
        assert resp.json()["dt_validade"] is None

    def test_finalizar_exige_resultado(self, client, auth_admin, trabalhador):
        aso = _criar_aso(client, trabalhador).json()
        resp = client.post(f"/api/v1/asos/{aso['id_aso']}/finalizar")
        assert resp.status_code == 400, resp.text
        resp = client.put(
            f"/api/v1/asos/{aso['id_aso']}",
            json={"ds_resultado": "APTO"},
        )
        assert resp.status_code == 200, resp.text
        resp = client.post(f"/api/v1/asos/{aso['id_aso']}/finalizar")
        assert resp.status_code == 200, resp.text
        assert resp.json()["ds_status"] == "FINALIZADO"
        assert resp.json()["dt_finalizacao"] is not None

    def test_aso_finalizado_nao_edita(self, client, auth_admin, trabalhador):
        aso = _criar_aso(client, trabalhador, ds_resultado="APTO").json()
        client.post(f"/api/v1/asos/{aso['id_aso']}/finalizar")
        resp = client.put(
            f"/api/v1/asos/{aso['id_aso']}", json={"ds_observacoes": "tarde demais"}
        )
        assert resp.status_code == 400, resp.text

    def test_pdf_do_aso_gera_bytes(self, client, auth_admin, trabalhador):
        aso = _criar_aso(client, trabalhador, ds_resultado="APTO").json()
        client.post(f"/api/v1/asos/{aso['id_aso']}/finalizar")
        resp = client.post(f"/api/v1/asos/{aso['id_aso']}/pdf")
        assert resp.status_code == 200, resp.text
        assert resp.headers["content-type"].startswith("application/pdf")
        assert resp.content[:4] == b"%PDF"
        assert len(resp.content) > 1000

    def test_ultimo_aso_do_trabalhador(self, client, auth_admin, trabalhador):
        aso = _criar_aso(client, trabalhador, ds_resultado="APTO").json()
        client.post(f"/api/v1/asos/{aso['id_aso']}/finalizar")
        resp = client.get(f"/api/v1/asos/trabalhador/{trabalhador['id_trabalhador']}/ultimo")
        assert resp.status_code == 200, resp.text
        assert resp.json()["aso"]["id_aso"] == aso["id_aso"]
        assert resp.json()["exames"] == []

    def test_ultimo_aso_sem_aso_retorna_vazio(self, client, auth_admin, trabalhador):
        resp = client.get(f"/api/v1/asos/trabalhador/{trabalhador['id_trabalhador']}/ultimo")
        assert resp.status_code == 200, resp.text
        assert resp.json()["aso"] is None

    def test_isolamento_por_tenant(self, client, auth_admin, db_session, test_tenant_id, empresa):
        # Segundo tenant no mesmo banco; nada do tenant 1 pode aparecer nele.
        outro = Tenant(slug="outra", nm_razao_social="Outra Clínica", fl_ativo=1)
        db_session.add(outro)
        db_session.commit()
        headers = {"X-Tenant-ID": "outra"}
        assert client.get("/api/v1/empresas", headers=headers).json() == []
        assert (
            client.get(f"/api/v1/empresas/{empresa['id_empresa']}", headers=headers).status_code
            == 404
        )
        assert client.get("/api/v1/asos", headers=headers).json() == []
