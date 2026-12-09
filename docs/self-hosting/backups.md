---
sidebar_position: 8
---

# Backups

Backups regulares são essenciais para proteger os dados clínicos do Audiogram.

## O Que é Feito Backup

O script `scripts/backup.sh` faz dump completo do banco PostgreSQL:

```bash
./scripts/backup.sh
```

Isso gera um arquivo SQL em `./backups/audiogram_backup_YYYYMMDD_HHMMSS.sql`.

## Agendamento Automático (cron)

Adicione ao crontab do servidor para backup diário às 02:00:

```bash
0 2 * * * /caminho/para/audiogram/scripts/backup.sh >> /var/log/audiogram-backup.log 2>&1
```

## Retenção de Backups

O script não remove backups antigos. Configure rotação manualmente ou com `logrotate`.

## Restauração

Para restaurar um backup:

```bash
./scripts/restore.sh ./backups/audiogram_backup_YYYYMMDD_HHMMSS.sql
```

O processo:
1. Para o backend (evita escritas durante a restauração)
2. Restaura o dump SQL no PostgreSQL
3. Reinicia o backend

## Verificação de Backup

Após restaurar, verifique se os dados estão íntegros:

```bash
./scripts/verify.sh
```

E faça login no sistema para confirmar o acesso.

## Volumes do Caddy

Os certificados SSL do Caddy estão nos volumes `caddy_data` e `caddy_config`. Eles são reemitidos automaticamente se perdidos, não sendo necessário backup.
