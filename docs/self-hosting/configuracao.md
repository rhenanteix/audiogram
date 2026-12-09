---
sidebar_position: 4
---

# Configuração

Todas as configurações de produção são feitas via variáveis de ambiente no arquivo `.env.prod`.

## Variáveis Principais

| Variável | Obrigatório | Descrição | Exemplo |
|----------|-------------|-----------|---------|
| `DOMAIN` | Sim | Domínio público da instalação | `audiogram.seudominio.com.br` |
| `APP_BASE_URL` | Sim | URL pública completa | `https://audiogram.seudominio.com.br` |
| `POSTGRES_DB` | Não | Nome do banco | `audiogram` |
| `POSTGRES_USER` | Não | Usuário do banco | `audiogram` |
| `POSTGRES_PASSWORD` | Sim | Senha do banco | `senha_forte` |
| `SECRET_KEY` | Sim | Chave JWT (mín. 32 chars) | Gerar com `scripts/generate-secret-key.sh` |
| `ADMIN_PASSWORD` | Sim | Senha inicial do admin | `senha_forte_admin` |
| `CORS_ORIGINS` | Sim | Origens CORS permitidas | `["https://seudominio.com.br"]` |
| `RUN_MIGRATIONS` | Não | Aplicar migrações no startup | `true` |
| `AUDIOGRAM_LICENSE_KEY` | Não | Licença Enterprise | `sua_licença_ou_vazio` |
| `DEFAULT_TENANT_SLUG` | Não | Slug do tenant padrão | `clinica` |
| `REQUIRE_EMAIL_VERIFICATION` | Não | Exigir verificação de e-mail | `false` |
| `SMTP_HOST` | Não | Servidor SMTP | `smtp.seudominio.com.br` |
| `SMTP_PORT` | Não | Porta SMTP | `587` |
| `SMTP_USER` | Não | Usuário SMTP | `usuario` |
| `SMTP_PASSWORD` | Não | Senha SMTP | `senha` |
| `SMTP_FROM` | Não | Remetente | `noreply@seudominio.com.br` |
| `VITE_API_URL` | Não | URL da API para o frontend | `/api` |

## Aplicando Mudanças

Após editar `.env.prod`, reinicie a pilha:

```bash
./scripts/stop.sh
./scripts/start.sh
```

Ou apenas recarregue os containers afetados:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d
```
