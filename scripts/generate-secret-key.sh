#!/bin/bash
set -euo pipefail

# ── generate-secret-key.sh ──
# Gera uma SECRET_KEY segura para JWT.
# Uso: ./scripts/generate-secret-key.sh
SECRET_KEY=$(python3 -c "import secrets; print(secrets.token_urlsafe(32))")
echo "SECRET_KEY=$SECRET_KEY"
echo ""
echo "Adicione esta linha ao seu .env.prod:"
echo "  SECRET_KEY=$SECRET_KEY"
