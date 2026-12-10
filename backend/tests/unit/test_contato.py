"""Testes do endpoint público POST /api/v1/contato (formulário da landing)."""
import pytest
from fastapi.testclient import TestClient

from app.db.models import Contato


def _payload(**overrides):
    data = {
        "nm_primeiro_nome": "Ana",
        "nm_sobrenome": "Silva",
        "ds_email": "ana@clinicaexemplo.com.br",
        "ds_empresa": "Clínica Exemplo",
        "ds_tamanho_empresa": "6-20",
        "ds_observacao": "Quero testar a hospedagem.",
    }
    data.update(overrides)
    return data


class TestCriarContato:
    def test_cria_e_persiste_no_banco(self, client: TestClient, db_session):
        response = client.post("/api/v1/contato", json=_payload())
        assert response.status_code == 201, response.text
        data = response.json()
        assert data["id_contato"]
        assert data["ds_email"] == "ana@clinicaexemplo.com.br"

        salvo = db_session.query(Contato).filter_by(id_contato=data["id_contato"]).first()
        assert salvo is not None
        assert salvo.nm_primeiro_nome == "Ana"
        assert salvo.ds_empresa == "Clínica Exemplo"

    @pytest.mark.parametrize("email", ["ana@gmail.com", "ana@hotmail.com", "ana@outlook.com"])
    def test_rejeita_email_pessoal(self, client: TestClient, email):
        response = client.post("/api/v1/contato", json=_payload(ds_email=email))
        assert response.status_code == 422, response.text

    def test_rejeita_campos_obrigatorios_ausentes(self, client: TestClient):
        response = client.post("/api/v1/contato", json={"nm_primeiro_nome": "Ana"})
        assert response.status_code == 422, response.text
