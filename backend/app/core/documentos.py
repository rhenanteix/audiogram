# app/core/documentos.py
"""Validação de CPF/CNPJ (apenas dígitos verificadores, sem consulta externa).

Funções puras e testáveis. Não consultam Receita Federal nem nenhum serviço:
só verificam se o número *pode* ser um CPF/CNPJ válido.
"""
from __future__ import annotations


def somente_digitos(valor: str | None) -> str:
    if not valor:
        return ""
    return "".join(ch for ch in valor if ch.isdigit())


def _digitos_verificadores_cpf(nove: str) -> str:
    soma = sum(int(d) * (10 - i) for i, d in enumerate(nove))
    resto = soma % 11
    d1 = 0 if resto < 2 else 11 - resto
    soma = sum(int(d) * (11 - i) for i, d in enumerate(nove + str(d1)))
    resto = soma % 11
    d2 = 0 if resto < 2 else 11 - resto
    return f"{d1}{d2}"


def validar_cpf(cpf: str | None) -> bool:
    """True se o CPF tem 11 dígitos e os dígitos verificadores conferem."""
    digitos = somente_digitos(cpf)
    if len(digitos) != 11 or len(set(digitos)) == 1:
        return False
    return digitos[9:] == _digitos_verificadores_cpf(digitos[:9])


def _digitos_verificadores_cnpj(doze: str) -> str:
    pesos1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    soma = sum(int(d) * p for d, p in zip(doze, pesos1))
    resto = soma % 11
    d1 = 0 if resto < 2 else 11 - resto
    pesos2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    soma = sum(int(d) * p for d, p in zip(doze + str(d1), pesos2))
    resto = soma % 11
    d2 = 0 if resto < 2 else 11 - resto
    return f"{d1}{d2}"


def validar_cnpj(cnpj: str | None) -> bool:
    """True se o CNPJ tem 14 dígitos e os dígitos verificadores conferem."""
    digitos = somente_digitos(cnpj)
    if len(digitos) != 14 or len(set(digitos)) == 1:
        return False
    return digitos[12:] == _digitos_verificadores_cnpj(digitos[:12])
