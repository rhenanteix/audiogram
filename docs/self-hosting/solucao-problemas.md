---
sidebar_position: 11
---

# Solução de Problemas

## Caddy não inicia

**Sintoma:** Container Caddy sai imediatamente ou não responde.

**Diagnóstico:**
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod logs caddy
```

**Causas comuns:**
- Porta 80 ou 443 já em uso por outro serviço
- Domínio não resolvendo para o IP do VPS
- Arquivo `Caddyfile` com sintaxe inválida

**Solução:** Verifique se nada mais usa as portas 80/443 e se o DNS está correto.

## Backend não inicia (500 ou container crash)

**Sintoma:** Endpoint `/api/` retorna erro ou container do backend reinicia em loop.

**Diagnóstico:**
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod logs backend
```

**Causas comuns:**
- Falha na migração Alembic (banco não pronto ou migração incompatível)
- `SECRET_KEY` ou `ADMIN_PASSWORD` com valores padrão em produção
- PostgreSQL não disponível

**Solução:** Verifique os logs, corrija a variável de ambiente e reinicie:
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod restart backend
```

## Erro de CORS no Frontend

**Sintoma:** Navegador bloqueia requisições do frontend para a API.

**Diagnóstico:** Verifique o console do navegador para erros CORS.

**Solução:** Confirme que `CORS_ORIGINS` inclui o domínio correto:
```env
CORS_ORIGINS=["https://audiogram.seudominio.com.br"]
```

E reinicie o backend.

## Erro de Autenticação (admin/admin não funciona)

**Sintoma:** Login com `admin` / `admin` falha.

**Causa:** Em produção, a senha padrão não é `admin`. Use a senha definida em `ADMIN_PASSWORD`.

**Solução:** Use a senha configurada em `.env.prod` na variável `ADMIN_PASSWORD`.

## Backup/Restauração Falha

**Sintoma:** Script de backup ou restauração retorna erro.

**Diagnóstico:** Verifique se o container do PostgreSQL está saudável:
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod ps db
```

**Solução:** Certifique-se de que o PostgreSQL está rodando e as credenciais em `.env.prod` estão corretas.

## Contatos

Para bugs e problemas, abra uma issue no [GitHub](https://github.com/rhenanteix/audiogram/issues).
