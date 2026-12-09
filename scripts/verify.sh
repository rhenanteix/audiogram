#!/bin/bash
set -euo pipefail

# ── verify.sh ──
# Verifica se a instalação está funcionando.
# Uso: ./scripts/verify.sh

ENV_FILE="${1:-.env.prod}"

if [ ! -f "$ENV_FILE" ]; then
    echo "ERRO: Arquivo de ambiente '$ENV_FILE' não encontrado."
    exit 1
fi

export $(grep -v '^#' "$ENV_FILE" | grep -v '^$' | xargs)

echo "=== Verificando instalação do Audiogram ==="
echo ""

echo "1. Status dos containers:"
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" ps

echo ""
echo "2. Health check do backend:"
if curl -sf "http://localhost:8000/" > /dev/null 2>&1; then
    echo "   ✓ Backend respondendo em http://localhost:8000/"
else
    echo "   ✗ Backend não respondeu"
fi

echo ""
echo "3. Health check do frontend (via Caddy):"
if curl -sf "https://${DOMAIN:-localhost}/" > /dev/null 2>&1; then
    echo "   ✓ Frontend respondendo em https://${DOMAIN:-localhost}/"
else
    echo "   ✗ Frontend não respondeu em https://${DOMAIN:-localhost}/ (verifique DNS e Caddy)"
fi

echo ""
echo "4. Proxy /api/:"
if curl -sf "https://${DOMAIN:-localhost}/api/" > /dev/null 2>&1; then
    echo "   ✓ Proxy /api/ funcionando"
else
    echo "   ✗ Proxy /api/ não respondeu (verifique Caddy)"
fi

echo ""
echo "=== Verificação concluída ==="
