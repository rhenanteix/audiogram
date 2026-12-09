#!/bin/bash
set -euo pipefail

# ── restore.sh ──
# Restaura backup do PostgreSQL.
# Uso: ./scripts/restore.sh arquivo_backup.sql [diretorio_env]

ENV_FILE="${2:-.env.prod}"
BACKUP_FILE="${1:?Uso: ./scripts/restore.sh arquivo_backup.sql [.env.prod]}"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "ERRO: Arquivo de backup '$BACKUP_FILE' não encontrado."
    exit 1
fi

export $(grep -v '^#' "$ENV_FILE" | grep -v '^$' | xargs)

echo "=== Restauração do Audiogram ==="
echo "Arquivo: $BACKUP_FILE"

# Para o backend para evitar escritas durante a restauração
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" stop backend

# Restaura o dump
cat "$BACKUP_FILE" | docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" exec -T db psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"

# Reinicia o backend
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" start backend

echo "✓ Restauração concluída."
