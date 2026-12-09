#!/bin/bash
set -euo pipefail

# ── update.sh ──
# Atualiza a instalação do Audiogram (pull + rebuild + restart).
# Uso: ./scripts/update.sh

ENV_FILE="${1:-.env.prod}"

if [ ! -f "$ENV_FILE" ]; then
    echo "ERRO: Arquivo de ambiente '$ENV_FILE' não encontrado."
    exit 1
fi

export $(grep -v '^#' "$ENV_FILE" | grep -v '^$' | xargs)

echo "=== Atualizando Audiogram ==="

echo "1. Fazendo pull das últimas imagens..."
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" pull

echo "2. Fazendo rebuild dos containers..."
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" up -d --build

echo "3. Removendo imagens antigas..."
docker image prune -f

echo ""
echo "=== Atualização concluída ==="
echo "Acesse: https://${DOMAIN:-seu-dominio}"
