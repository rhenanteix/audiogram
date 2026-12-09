#!/bin/bash
set -euo pipefail

# ── start.sh ──
# Inicia a pilha de produção do Audiogram.
# Uso: ./scripts/start.sh

ENV_FILE="${1:-.env.prod}"

if [ ! -f "$ENV_FILE" ]; then
    echo "ERRO: Arquivo de ambiente '$ENV_FILE' não encontrado."
    echo "Copie .env.prod.example para .env.prod e ajuste os valores."
    exit 1
fi

echo "=== Iniciando Audiogram (produção) ==="
echo "Arquivo de ambiente: $ENV_FILE"
export $(grep -v '^#' "$ENV_FILE" | grep -v '^$' | xargs)

docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" up -d --build

echo ""
echo "=== Aguardando serviços ficarem saudáveis ==="
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" ps

echo ""
echo "=== Pronto! ==="
echo "Acesse: https://${DOMAIN:-seu-dominio}"
