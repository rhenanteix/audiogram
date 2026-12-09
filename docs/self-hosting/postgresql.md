---
sidebar_position: 7
---

# PostgreSQL

O Audiogram utiliza PostgreSQL como banco de dados em produção. O SQLite é mantido apenas para desenvolvimento e pilotos locais.

## Por que PostgreSQL em Produção?

- Suporte a múltiplos usuários simultâneos
- Backup e restauração confiáveis
- Melhor performance para consultas complexas
- Integridade referencial e constraints

## Configuração

As variáveis do PostgreSQL estão em `.env.prod`:

```env
POSTGRES_DB=audiogram
POSTGRES_USER=audiogram
POSTGRES_PASSWORD=senha_forte
```

O `DATABASE_URL` é montado automaticamente pelo `docker-compose.prod.yml`:

```
postgresql+psycopg://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
```

## Persistência de Dados

O volume `postgres_data` no `docker-compose.prod.yml` garante que os dados sejam preservados mesmo após reiniciar ou recriar o container:

```yaml
volumes:
  - postgres_data:/var/lib/postgresql/data
```

## Acessando o Banco Diretamente

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod exec db psql -U audiogram -d audiogram
```

## Migrações

As migrações Alembic são aplicadas automaticamente no startup do backend quando `RUN_MIGRATIONS=true`:

```bash
# Aplicar manualmente (se necessário)
docker compose -f docker-compose.prod.yml --env-file .env.prod exec backend alembic upgrade head
```

## Backup do Banco

Consulte a seção [Backups](backups.md) para procedimentos de backup e restauração.
