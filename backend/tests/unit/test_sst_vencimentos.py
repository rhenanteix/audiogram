"""Testes de API da Fase 2 (Vencimentos & PCMSO).

Cenário (hoje = data real do teste; validades calculadas pela regra NR-7,
trabalhador nascido em 1990, empresa grau 2 → periódico bienal):
- T1: ASO 2024-01-10 → validade 2026-01-10 → VENCIDO.
- T2: ASO 2025-06-01 → validade 2027-06-01 → fora da janela de 90 dias.
- T3: sem ASO → SEM_ASO.
- T4: ASO 2025-01-20 → validade 2027-01-20 → dentro de 60/90 dias, fora de 30.
As janelas são calculadas em relação a hoje, por isso os testes usam a
própria data de hoje para montar o cenário (sem depender de 2026-12-05).
"""
from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.dependencies import get_current_user
from app.db.models import User


@pytest.fixture
def auth_admin(test_tenant_id):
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


def _dt_aso_para_validade(validade: date) -> str:
    # Validade = dt_aso + 24 meses (bienal). Volta 24 meses a partir da validade.
    ano, mes = validade.year, validade.month
    mes -= 24
    while mes <= 0:
        mes += 12
        ano -= 1
    from calendar import monthrange

    dia = min(validade.day, monthrange(ano, mes)[1])
    return date(ano, mes, dia).isoformat()


@pytest.fixture
def cenario(client: TestClient, auth_admin, test_tenant_id):
    hoje = date.today()
    empresa = client.post(
        "/api/v1/empresas",
        json={"nm_razao_social": "Indústria Exemplo SA", "nr_grau_risco": 2},
    ).json()

    def trabalhador(nome, cpf):
        resp = client.post(
            "/api/v1/trabalhadores",
            json={
                "id_empresa": empresa["id_empresa"],
                "nm_trabalhador": nome,
                "ds_cpf": cpf,
                "dt_nascimento": "1990-05-10",
                "ds_funcao": "Operador",
            },
        )
        assert resp.status_code == 201, resp.text
        return resp.json()

    def aso_finalizado(trab, validade):
        resp = client.post(
            "/api/v1/asos",
            json={
                "id_trabalhador": trab["id_trabalhador"],
                "ds_tipo": "PERIODICO",
                "ds_resultado": "APTO",
                "dt_aso": _dt_aso_para_validade(validade),
            },
        )
        assert resp.status_code == 201, resp.text
        aso = resp.json()
        assert aso["dt_validade"] == validade.isoformat(), aso
        resp = client.post(f"/api/v1/asos/{aso['id_aso']}/finalizar")
        assert resp.status_code == 200, resp.text
        return aso

    t1 = trabalhador("Vencido Silva", "11144477735")
    t2 = trabalhador("Em Dia Souza", "22255588846")
    t3 = trabalhador("Sem Aso Lima", "33366699957")
    t4 = trabalhador("Vencendo Costa", "44477700083")
    aso_finalizado(t1, hoje - timedelta(days=10))  # vencido há 10 dias
    aso_finalizado(t2, hoje + timedelta(days=180))  # fora da janela
    aso_finalizado(t4, hoje + timedelta(days=46))  # dentro de 60/90, fora de 30
    return {"empresa": empresa, "t1": t1, "t2": t2, "t3": t3, "t4": t4, "hoje": hoje}


class TestVencimentos:
    def test_janela_30_dias(self, client, auth_admin, cenario):
        resp = client.get("/api/v1/vencimentos?dias=30")
        assert resp.status_code == 200, resp.text
        nomes = {i["nm_trabalhador"]: i for i in resp.json()["items"]}
        assert set(nomes) == {"Vencido Silva", "Sem Aso Lima"}
        assert nomes["Vencido Silva"]["ds_situacao"] == "VENCIDO"
        assert nomes["Vencido Silva"]["dias_restantes"] == -10
        assert nomes["Sem Aso Lima"]["ds_situacao"] == "SEM_ASO"

    def test_janela_60_dias_inclui_vencendo(self, client, auth_admin, cenario):
        resp = client.get("/api/v1/vencimentos?dias=60")
        assert resp.status_code == 200, resp.text
        nomes = {i["nm_trabalhador"]: i for i in resp.json()["items"]}
        assert set(nomes) == {"Vencido Silva", "Sem Aso Lima", "Vencendo Costa"}
        assert nomes["Vencendo Costa"]["ds_situacao"] == "VENCENDO"
        assert nomes["Vencendo Costa"]["dias_restantes"] == 46

    def test_janela_90_dias_nao_inclui_em_dia(self, client, auth_admin, cenario):
        resp = client.get("/api/v1/vencimentos?dias=90")
        nomes = {i["nm_trabalhador"] for i in resp.json()["items"]}
        assert "Em Dia Souza" not in nomes

    def test_resumo(self, client, auth_admin, cenario):
        resp = client.get("/api/v1/vencimentos/resumo")
        assert resp.status_code == 200, resp.text
        data = resp.json()
        assert data["vencidos"] == 1
        assert data["vencendo_30"] == 0
        assert data["vencendo_90"] == 1
        assert data["sem_aso"] == 1
        assert data["total_trabalhadores"] == 4

    def test_exportar_csv(self, client, auth_admin, cenario):
        resp = client.get("/api/v1/vencimentos/exportar?dias=30")
        assert resp.status_code == 200, resp.text
        assert "text/csv" in resp.headers["content-type"]
        texto = resp.content.decode("utf-8-sig")
        linhas = texto.strip().splitlines()
        assert linhas[0].startswith("trabalhador;cpf;funcao")
        assert any("Vencido Silva" in l for l in linhas)
        assert any("Sem Aso Lima" in l for l in linhas)
        assert not any("Em Dia Souza" in l for l in linhas)

    def test_sem_auth_401(self, client, cenario):
        # cenario usou auth_admin; aqui o override já foi limpo? Não — o
        # fixture auth_admin vive até o fim do teste. Sem ele, 401.
        # Para testar sem auth, removemos o override manualmente.
        app.dependency_overrides.pop(get_current_user, None)
        try:
            assert client.get("/api/v1/vencimentos").status_code == 401
            assert client.get("/api/v1/vencimentos/resumo").status_code == 401
        finally:
            pass  # o client fixture limpa os overrides no teardown
