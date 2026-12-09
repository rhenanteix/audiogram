---
sidebar_position: 6
---

# SMTP

O Audiogram pode enviar e-mails para verificação de conta, redefinição de senha e notificações.

## Configuração

Edite `.env.prod`:

```env
REQUIRE_EMAIL_VERIFICATION=false
SMTP_HOST=smtp.seudominio.com.br
SMTP_PORT=587
SMTP_USER=usuario@seudominio.com.br
SMTP_PASSWORD=senha_smtp
SMTP_FROM=noreply@seudominio.com.br
```

## Variáveis

| Variável | Descrição | Exemplo |
|----------|-----------|---------|
| `REQUIRE_EMAIL_VERIFICATION` | Exigir verificação de e-mail no cadastro | `true` ou `false` |
| `SMTP_HOST` | Servidor SMTP | `smtp.seudominio.com.br` |
| `SMTP_PORT` | Porta SMTP | `587` |
| `SMTP_USER` | Usuário SMTP | `usuario@seudominio.com.br` |
| `SMTP_PASSWORD` | Senha SMTP | `senha` |
| `SMTP_FROM` | Endereço remetente | `noreply@seudominio.com.br` |

## Teste de SMTP

Após configurar, reinicie o backend:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod restart backend
```

E teste o envio de e-mail através da interface ou endpoint de cadastro.

## Sem SMTP

Se `SMTP_HOST` estiver vazio, o envio de e-mails é desativado. O cadastro de usuários continua funcionando sem verificação de e-mail.
