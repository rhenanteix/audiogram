"""Testes para Fase 3 — Reabilitação Auditiva e Aparelhos."""
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.dependencies import get_db, get_current_user, get_current_tenant
from app.db.models import User, Paciente, Tenant
from app.schemas.paciente import PacienteCreate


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

    def _tenant():
        return Tenant(id_tenant=id_tenant, slug="clinica", nm_razao_social="Clínica Teste", fl_ativo=1)

    app.dependency_overrides[get_current_user] = _user
    app.dependency_overrides[get_current_tenant] = _tenant


def teardown_auth_override():
    app.dependency_overrides.clear()


def _criar_paciente(client: TestClient, nome: str = "Paciente Teste Dispositivo") -> int:
    response = client.post(
        "/api/v1/pacientes/",
        json={
            "nm_paciente": nome,
            "ds_sexo": "M",
            "ds_documento": "12345678901",
            "ds_email": "paciente@teste.com",
        },
    )
    assert response.status_code in (200, 201), response.text
    return response.json()["id_paciente"]


class TestDispositivoAuditivo:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client)
        yield
        teardown_auth_override()

    def test_criar_dispositivo(self, client: TestClient):
        payload = {
            "ds_fabricante": "Phonak",
            "ds_modelo": "Audeo Paradise",
            "ds_tipo": "RIC",
            "ds_lateralidade": "BINAURAL",
            "ds_numero_serie": "SN123456",
            "ds_status": "PRESCRITO",
            "ds_observacoes": "Primeiro aparelho",
        }
        response = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["ds_fabricante"] == "Phonak"
        assert data["ds_status"] == "PRESCRITO"
        assert data["id_paciente"] == self.id_paciente
        assert "id_dispositivo" in data
        self.id_dispositivo = data["id_dispositivo"]

    def test_listar_dispositivos_paciente(self, client: TestClient):
        # Cria um dispositivo primeiro
        client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={
                "ds_fabricante": "Phonak",
                "ds_modelo": "Audeo Paradise",
                "ds_status": "PRESCRITO",
            },
        )
        response = client.get(f"/api/v1/dispositivos/paciente/{self.id_paciente}")
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_obter_dispositivo(self, client: TestClient):
        create_res = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "PRESCRITO"},
        )
        id_disp = create_res.json()["id_dispositivo"]

        response = client.get(f"/api/v1/dispositivos/{id_disp}")
        assert response.status_code == 200, response.text
        data = response.json()
        assert data["id_dispositivo"] == id_disp

    def test_atualizar_dispositivo(self, client: TestClient):
        create_res = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "PRESCRITO"},
        )
        id_disp = create_res.json()["id_dispositivo"]

        response = client.patch(
            f"/api/v1/dispositivos/{id_disp}",
            json={"ds_fabricante": "Oticon", "ds_status": "ENTREGUE"},
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert data["ds_fabricante"] == "Oticon"
        assert data["ds_status"] == "ENTREGUE"

    def test_altera_status_dispositivo(self, client: TestClient):
        create_res = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "PRESCRITO"},
        )
        id_disp = create_res.json()["id_dispositivo"]

        response = client.patch(
            f"/api/v1/dispositivos/{id_disp}/status",
            json={"ds_status": "ENTREGUE", "ds_observacao": "Entregue ao paciente"},
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert data["ds_status"] == "ENTREGUE"

    def test_historico_status_dispositivo(self, client: TestClient):
        create_res = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "PRESCRITO"},
        )
        id_disp = create_res.json()["id_dispositivo"]

        # Muda o status para gerar histórico
        client.patch(
            f"/api/v1/dispositivos/{id_disp}/status",
            json={"ds_status": "ENTREGUE"},
        )

        response = client.get(f"/api/v1/dispositivos/{id_disp}/historico")
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_arquivar_dispositivo(self, client: TestClient):
        create_res = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "PRESCRITO"},
        )
        id_disp = create_res.json()["id_dispositivo"]

        response = client.delete(f"/api/v1/dispositivos/{id_disp}")
        assert response.status_code == 204, response.text

    def test_isolamento_tenant(self, client: TestClient):
        """Dispositivo de um tenant não deve aparecer em outro."""
        # Cria dispositivo no tenant atual (id_tenant=1)
        client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "PRESCRITO"},
        )

        # Tenta acessar com tenant diferente - paciente não existe nesse tenant
        setup_auth_override(is_admin=True, id_tenant=999)
        try:
            response = client.get(f"/api/v1/dispositivos/paciente/{self.id_paciente}")
            assert response.status_code == 404, response.text
        finally:
            teardown_auth_override()
            setup_auth_override(is_admin=True, id_tenant=1)


class TestAdaptacao:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client, "Paciente Adaptacao")
        # Cria dispositivo para vincular
        resp = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "ENTREGUE"},
        )
        self.id_dispositivo = resp.json()["id_dispositivo"]
        yield
        teardown_auth_override()

    def test_criar_adaptacao(self, client: TestClient):
        payload = {
            "id_dispositivo": self.id_dispositivo,
            "ds_procedimento": "Adaptação inicial",
            "ds_configuracao_utilizada": "Canais 20",
            "ds_status": "CONCLUIDA",
        }
        response = client.post(
            f"/api/v1/dispositivos/adaptacoes/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["id_dispositivo"] == self.id_dispositivo
        assert data["ds_procedimento"] == "Adaptação inicial"

    def test_listar_adaptacoes_paciente(self, client: TestClient):
        client.post(
            f"/api/v1/dispositivos/adaptacoes/?id_paciente={self.id_paciente}",
            json={
                "id_dispositivo": self.id_dispositivo,
                "ds_procedimento": "Adaptação inicial",
                "ds_status": "CONCLUIDA",
            },
        )
        response = client.get(
            f"/api/v1/dispositivos/adaptacoes/paciente/{self.id_paciente}"
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_atualizar_adaptacao(self, client: TestClient):
        create_res = client.post(
            f"/api/v1/dispositivos/adaptacoes/?id_paciente={self.id_paciente}",
            json={
                "id_dispositivo": self.id_dispositivo,
                "ds_procedimento": "Adaptação inicial",
                "ds_status": "CONCLUIDA",
            },
        )
        id_adap = create_res.json()["id_adaptacao"]

        response = client.patch(
            f"/api/v1/dispositivos/adaptacoes/{id_adap}",
            json={"ds_procedimento": "Adaptação revisada"},
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert data["ds_procedimento"] == "Adaptação revisada"


class TestAjuste:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client, "Paciente Ajuste")
        resp = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "ENTREGUE"},
        )
        self.id_dispositivo = resp.json()["id_dispositivo"]
        yield
        teardown_auth_override()

    def test_criar_ajuste(self, client: TestClient):
        payload = {
            "id_dispositivo": self.id_dispositivo,
            "ds_motivo": "Ajuste de ganho",
            "ds_orelha": "OD",
            "ds_alteracao_realizada": "Aumento de ganho em 2kHz",
            "ds_status": "REALIZADO",
        }
        response = client.post(
            f"/api/v1/dispositivos/ajustes/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["id_dispositivo"] == self.id_dispositivo
        assert data["ds_motivo"] == "Ajuste de ganho"

    def test_listar_ajustes_dispositivo(self, client: TestClient):
        client.post(
            f"/api/v1/dispositivos/ajustes/?id_paciente={self.id_paciente}",
            json={
                "id_dispositivo": self.id_dispositivo,
                "ds_motivo": "Ajuste de ganho",
                "ds_status": "REALIZADO",
            },
        )
        response = client.get(
            f"/api/v1/dispositivos/ajustes/dispositivo/{self.id_dispositivo}"
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1


class TestDevolucao:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client, "Paciente Devolucao")
        resp = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "ENTREGUE"},
        )
        self.id_dispositivo = resp.json()["id_dispositivo"]
        yield
        teardown_auth_override()

    def test_criar_devolucao(self, client: TestClient):
        payload = {
            "id_dispositivo": self.id_dispositivo,
            "ds_motivo": "Insatisfação do paciente",
            "ds_estado_dispositivo": "Bom estado",
            "ds_status": "CONCLUIDA",
        }
        response = client.post(
            f"/api/v1/dispositivos/devolucoes/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["id_dispositivo"] == self.id_dispositivo
        assert data["ds_motivo"] == "Insatisfação do paciente"


class TestAcompanhamentoSubjetivo:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client, "Paciente Acompanhamento")
        resp = client.post(
            f"/api/v1/dispositivos/?id_paciente={self.id_paciente}",
            json={"ds_fabricante": "Phonak", "ds_status": "ENTREGUE"},
        )
        self.id_dispositivo = resp.json()["id_dispositivo"]
        yield
        teardown_auth_override()

    def test_criar_acompanhamento(self, client: TestClient):
        payload = {
            "id_dispositivo": self.id_dispositivo,
            "ds_tipo": "BENEFICIO_PERCEBIDO",
            "ds_resposta": "Melhora significativa na compreensão",
            "ds_status": "REGISTRADO",
        }
        response = client.post(
            f"/api/v1/dispositivos/acompanhamentos/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["ds_tipo"] == "BENEFICIO_PERCEBIDO"
        assert data["ds_resposta"] == "Melhora significativa na compreensão"

    def test_listar_acompanhamentos_paciente(self, client: TestClient):
        client.post(
            f"/api/v1/dispositivos/acompanhamentos/?id_paciente={self.id_paciente}",
            json={
                "id_dispositivo": self.id_dispositivo,
                "ds_tipo": "BENEFICIO_PERCEBIDO",
                "ds_resposta": "Melhora",
                "ds_status": "REGISTRADO",
            },
        )
        response = client.get(
            f"/api/v1/dispositivos/acompanhamentos/paciente/{self.id_paciente}"
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1


class TestQuestionario:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client, "Paciente Questionario")
        yield
        teardown_auth_override()

    def test_criar_questionario(self, client: TestClient):
        payload = {
            "nm_questionario": "APHAB",
            "ds_versao": "1.0",
            "ds_escala": "A a F",
            "ds_instrucoes": "Responda com base na sua experiência",
        }
        response = client.post("/api/v1/dispositivos/questionarios", json=payload)
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["nm_questionario"] == "APHAB"
        assert "id_questionario" in data
        self.id_questionario = data["id_questionario"]

    def test_listar_questionarios(self, client: TestClient):
        client.post(
            "/api/v1/dispositivos/questionarios",
            json={"nm_questionario": "APHAB", "ds_versao": "1.0"},
        )
        response = client.get("/api/v1/dispositivos/questionarios")
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_criar_aplicacao_questionario(self, client: TestClient):
        # Cria questionário
        q_resp = client.post(
            "/api/v1/dispositivos/questionarios",
            json={"nm_questionario": "APHAB", "ds_versao": "1.0"},
        )
        id_q = q_resp.json()["id_questionario"]

        payload = {
            "id_questionario": id_q,
            "ds_status": "APLICADO",
        }
        response = client.post(
            f"/api/v1/dispositivos/aplicacoes-questionario/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["id_questionario"] == id_q
        assert data["id_paciente"] == self.id_paciente
        self.id_aplicacao = data["id_aplicacao"]

    def test_criar_respostas_questionario(self, client: TestClient):
        # Cria aplicação
        q_resp = client.post(
            "/api/v1/dispositivos/questionarios",
            json={"nm_questionario": "APHAB", "ds_versao": "1.0"},
        )
        id_q = q_resp.json()["id_questionario"]
        app_resp = client.post(
            f"/api/v1/dispositivos/aplicacoes-questionario/?id_paciente={self.id_paciente}",
            json={"id_questionario": id_q, "ds_status": "APLICADO"},
        )
        id_app = app_resp.json()["id_aplicacao"]

        payload = [
            {"ds_pergunta": "P1", "ds_resposta": "Sim", "nr_valor_numerico": 5},
            {"ds_pergunta": "P2", "ds_resposta": "Não", "nr_valor_numerico": 2},
        ]
        response = client.post(
            f"/api/v1/dispositivos/respostas-questionario/?id_aplicacao={id_app}",
            json=payload,
        )
        assert response.status_code == 201, response.text

        # Lista respostas
        response = client.get(f"/api/v1/dispositivos/respostas-questionario/{id_app}")
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) == 2


class TestRevisaoAcompanhamento:

    @pytest.fixture(autouse=True)
    def setup_teardown(self, client: TestClient):
        setup_auth_override(is_admin=True)
        self.id_paciente = _criar_paciente(client, "Paciente Revisao")
        yield
        teardown_auth_override()

    def test_criar_revisao(self, client: TestClient):
        from datetime import date, timedelta
        dt_prevista = (date.today() + timedelta(days=30)).isoformat()
        payload = {
            "dt_prevista": dt_prevista,
            "ds_motivo": "Revisão periódica de 6 meses",
            "ds_status": "AGENDADA",
        }
        response = client.post(
            f"/api/v1/dispositivos/revisoes/?id_paciente={self.id_paciente}",
            json=payload,
        )
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["ds_motivo"] == "Revisão periódica de 6 meses"
        assert data["ds_status"] == "AGENDADA"
        self.id_revisao = data["id_revisao"]

    def test_listar_revisoes_paciente(self, client: TestClient):
        from datetime import date, timedelta
        dt_prevista = (date.today() + timedelta(days=30)).isoformat()
        client.post(
            f"/api/v1/dispositivos/revisoes/?id_paciente={self.id_paciente}",
            json={"dt_prevista": dt_prevista, "ds_status": "AGENDADA"},
        )
        response = client.get(
            f"/api/v1/dispositivos/revisoes/paciente/{self.id_paciente}"
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 1

    def test_atualizar_revisao(self, client: TestClient):
        from datetime import date, timedelta
        dt_prevista = (date.today() + timedelta(days=30)).isoformat()
        create_res = client.post(
            f"/api/v1/dispositivos/revisoes/?id_paciente={self.id_paciente}",
            json={"dt_prevista": dt_prevista, "ds_status": "AGENDADA"},
        )
        id_rev = create_res.json()["id_revisao"]

        response = client.patch(
            f"/api/v1/dispositivos/revisoes/{id_rev}",
            json={"ds_status": "REALIZADA"},
        )
        assert response.status_code == 200, response.text
        data = response.json()
        assert data["ds_status"] == "REALIZADA"


@pytest.mark.parametrize("status_invalido", ["INVALIDO", "DESCONHECIDO"])
def test_status_invalido_rejeitado(client: TestClient, status_invalido):
    setup_auth_override(is_admin=True)
    try:
        id_pac = _criar_paciente(client, "Paciente Status Invalido")
        response = client.post(
            f"/api/v1/dispositivos/?id_paciente={id_pac}",
            json={"ds_fabricante": "Phonak", "ds_status": status_invalido},
        )
        assert response.status_code == 422, response.text
    finally:
        teardown_auth_override()
