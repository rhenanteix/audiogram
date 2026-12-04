#!/usr/bin/env python3
"""Gera uma AUDIOGRAM_LICENSE_KEY (JWT HS256) assinada com o SECRET_KEY do backend.

NÃO existe servidor de licença externo: a chave é auto-assinada. Gere com o MESMO
SECRET_KEY do ambiente onde a API roda (Render/produção), senão a licença será
considerada inválida e o sistema opera em modo Community.

Exemplos:
    # Licença Enterprise sem expiração (usa SECRET_KEY do ambiente/backend/.env)
    python3 scripts/generate_license.py

    # Com expiração e limite de tenants
    SECRET_KEY="minha-chave-forte" python3 scripts/generate_license.py \
        --max-tenants 500 --expires 2027-12-31T23:59:59Z

    # Definir a variável no Render/Vercel com a saída (o token) na íntegra.
"""
from __future__ import annotations

import argparse
import os
import sys

# Permite rodar como `python3 scripts/generate_license.py` a partir de backend/.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from jose import jwt

from app.config import settings


def build_payload(args: argparse.Namespace) -> dict:
    payload: dict = {
        "sub": "audiogram-license",
        "plan": args.plan,
        "max_tenants": args.max_tenants,
        "features": [f.strip() for f in args.features.split(",") if f.strip()],
    }
    if args.expires:
        payload["expires_at"] = args.expires
    return payload


def main() -> None:
    parser = argparse.ArgumentParser(description="Gera a AUDIOGRAM_LICENSE_KEY (JWT).")
    parser.add_argument("--plan", default="enterprise", help="enterprise | community")
    parser.add_argument("--max-tenants", type=int, default=1000, help="Limite de clínicas/tenants")
    parser.add_argument(
        "--features",
        default="white_label,multi_tenancy,audit_log,webhooks",
        help="Lista de features separadas por vírgula",
    )
    parser.add_argument(
        "--expires",
        default="",
        help="Data de expiração ISO-8601 (ex.: 2027-12-31T23:59:59Z). Vazio = sem expiração",
    )
    args = parser.parse_args()

    token = jwt.encode(build_payload(args), settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    print(token)


if __name__ == "__main__":
    main()