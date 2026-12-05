"""Testes das regras puras da Fase 1: prazos do ASO (NR-7) e CPF/CNPJ."""
from datetime import date

from app.core.documentos import validar_cpf, validar_cnpj
from app.core.prazos_aso import (
    adicionar_meses,
    calcular_dt_validade,
    meses_ate_proximo_periodico,
)


class TestPrazosASO:
    def test_periodico_18_a_45_grau_2_bienal(self):
        assert calcular_dt_validade(
            "PERIODICO", date(2026, 1, 15), grau_risco=2, dt_nascimento=date(1990, 5, 10)
        ) == date(2028, 1, 15)

    def test_periodico_maior_de_45_anual(self):
        assert calcular_dt_validade(
            "PERIODICO", date(2026, 1, 15), grau_risco=2, dt_nascimento=date(1970, 5, 10)
        ) == date(2027, 1, 15)

    def test_periodico_menor_de_18_anual(self):
        assert calcular_dt_validade(
            "PERIODICO", date(2026, 1, 15), grau_risco=1, dt_nascimento=date(2009, 6, 1)
        ) == date(2027, 1, 15)

    def test_periodico_grau_3_anual_mesmo_jovem(self):
        assert calcular_dt_validade(
            "PERIODICO", date(2026, 1, 15), grau_risco=3, dt_nascimento=date(1990, 5, 10)
        ) == date(2027, 1, 15)

    def test_admissional_usa_mesma_regra_do_periodico(self):
        assert calcular_dt_validade(
            "ADMISSIONAL", date(2026, 3, 1), grau_risco=2, dt_nascimento=date(1995, 3, 1)
        ) == date(2028, 3, 1)

    def test_demissional_nao_tem_validade(self):
        assert (
            calcular_dt_validade(
                "DEMISSIONAL", date(2026, 1, 15), grau_risco=2, dt_nascimento=date(1990, 5, 10)
            )
            is None
        )

    def test_mudanca_funcao_e_retorno_12_meses(self):
        assert calcular_dt_validade(
            "MUDANCA_FUNCAO", date(2026, 1, 15)
        ) == date(2027, 1, 15)
        assert calcular_dt_validade(
            "RETORNO_TRABALHO", date(2026, 1, 15)
        ) == date(2027, 1, 15)

    def test_meses_ate_proximo_periodico(self):
        assert meses_ate_proximo_periodico(2, 35) == 24
        assert meses_ate_proximo_periodico(2, 50) == 12
        assert meses_ate_proximo_periodico(4, 35) == 12
        assert meses_ate_proximo_periodico(None, None) == 24

    def test_adicionar_meses_ajusta_fim_do_mes(self):
        assert adicionar_meses(date(2026, 1, 31), 1) == date(2026, 2, 28)
        assert adicionar_meses(date(2026, 12, 15), 2) == date(2027, 2, 15)


class TestDocumentos:
    def test_cpf_valido(self):
        assert validar_cpf("11144477735") is True
        assert validar_cpf("111.444.777-35") is True

    def test_cpf_invalido(self):
        assert validar_cpf("11144477736") is False  # dígito errado
        assert validar_cpf("11111111111") is False  # todos iguais
        assert validar_cpf("123") is False
        assert validar_cpf(None) is False

    def test_cnpj_valido(self):
        assert validar_cnpj("11222333000181") is True
        assert validar_cnpj("11.222.333/0001-81") is True

    def test_cnpj_invalido(self):
        assert validar_cnpj("11222333000182") is False
        assert validar_cnpj("11111111111111") is False
