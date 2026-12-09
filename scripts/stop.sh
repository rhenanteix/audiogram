#!/bin/bash
set -euo pipefail

# ── stop.sh ──
# Encerra a pilha de produção do Audiogram.
# Uso: ./scripts/stop.sh

ENV_FILE="${1:-.env.prod}"

echo "=== Parando Audiogram ==="
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" down

echo "=== Concluído ==="
