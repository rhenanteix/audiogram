---
sidebar_position: 9
---

# Atualização e Rollback

## Atualização

O script `scripts/update.sh` atualiza a instalação para a versão mais recente:

```bash
./scripts/update.sh
```

O processo:
1. Faz pull das últimas imagens Docker
2. Reconstrói os containers com `--build`
3. Reinicia os serviços
4. Remove imagens órfãs

Antes de atualizar em produção, recomenda-se:
1. Fazer backup do banco (`./scripts/backup.sh`)
2. Testar em um ambiente de staging

## Rollback

Se uma atualização causar problemas, você pode reverter para a versão anterior:

```bash
# 1. Identificar a imagem anterior
docker images audiogram-backend

# 2. Fazer rollback no docker-compose.prod.yml
# Altere a tag da imagem para a versão anterior

# 3. Reiniciar
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```

Ou, se preferir, restaure o banco de um backup anterior:

```bash
./scripts/restore.sh ./backups/audiogram_backup_YYYYMMDD_HHMMSS.sql
```

## Migrações na Atualização

As migrações Alembic são aplicadas automaticamente no startup do backend. Se uma migração falhar, o container do backend não inicia (comportamento intencional para evitar dados inconsistentes).

Verifique os logs:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod logs backend
```
