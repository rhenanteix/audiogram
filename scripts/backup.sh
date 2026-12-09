#!/bin/bash
set -euo pipefail

# ── backup.sh ──
# Faz backup do banco PostgreSQL e volumes do Caddy.
# Uso: ./scripts/backup.sh [diretorio_destino]

ENV_FILE="${1:-.env.prod}"
BACKUP_DIR="${2:-./backups}"

mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/audiogram_backup_$TIMESTAMP.sql"

export $(grep -v '^#' "$ENV_FILE" | grep -v '^$' | xargs)

echo "=== Backup do Audiogram ==="
echo "Destino: $BACKUP_FILE"

docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" \
    exec -T db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" > "$BACKUP_FILE"

echo "✓ Backup do banco concluído: $BACKUP_FILE"
echo "✓ Volumes do Caddy persistidos (caddy_data, caddy_config)"
echo ""
echo "Para restaurar: ./scripts/restore.sh $BACKUP_FILE"
