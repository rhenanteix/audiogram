#!/bin/bash
set -euo pipefail

# ── entrypoint-prod.sh ──
# Entrypoint do backend em produção (PostgreSQL).
# 1. Aguarda o PostgreSQL estar disponível.
# 2. Aplica migrações Alembic (falha crítica → encerra o container).
# 3. Roda o seed (tenant + perfis + admin com senha segura via env).
# 4. Inicia o uvicorn.

echo "[entrypoint] Aguardando PostgreSQL em ${DB_HOST:-db}:${DB_PORT:-5432}..."
for i in $(seq 1 60); do
    if python3 -c "
import psycopg2, sys
try:
    conn = psycopg2.connect(
        host='${DB_HOST:-db}',
        port=${DB_PORT:-5432},
        user='${POSTGRES_USER:-audiogram}',
        password='${POSTGRES_PASSWORD:-change-me}',
        dbname='${POSTGRES_DB:-audiogram}',
        connect_timeout=2
    )
    conn.close()
    sys.exit(0)
except Exception as e:
    print(f'Tentativa {i}/60: PostgreSQL não pronto: {e}')
    sys.exit(1)
" 2>/dev/null; then
        echo "[entrypoint] PostgreSQL disponível."
        break
    fi
    if [ "$i" -eq 60 ]; then
        echo "[entrypoint] ERRO: PostgreSQL não respondeu após 60 tentativas. Encerrando."
        exit 1
    fi
    sleep 2
done

# ── 2. Migrações Alembic (obrigatório em produção) ─────────────────────────────
echo "[entrypoint] Aplicando migrações Alembic (alembic upgrade head)..."
if ! alembic upgrade head; then
    echo "[entrypoint] ERRO CRÍTICO: falha ao aplicar migrações. Encerrando."
    exit 1
fi
echo "[entrypoint] Migrações aplicadas com sucesso."

# ── 3. Seed (tenant padrão + perfis + admin) ──────────────────────────────────
echo "[entrypoint] Executando seed (tenant + perfis + admin)..."
python3 -c "
from app.db.seed import init_db
from app.db.session import engine
init_db(engine_=engine)
" || echo "[entrypoint] Aviso: seed falhou ou já aplicado."

# ── 4. Inicia o uvicorn ────────────────────────────────────────────────────────
echo "[entrypoint] Iniciando uvicorn na porta 8000..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
