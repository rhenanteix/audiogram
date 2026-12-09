---
sidebar_position: 10
---

# Segurança

O Audiogram self-hosted implementa as seguintes práticas de segurança:

## CORS Restrito

Em produção, o CORS é restrito ao domínio configurado em `CORS_ORIGINS`. Nunca use `*` em produção.

```env
CORS_ORIGINS=["https://audiogram.seudominio.com.br"]
```

## Sem Senhas Padrão

- Não existe senha `admin/admin` em produção
- `ADMIN_PASSWORD` deve ser definida via variável de ambiente
- `SECRET_KEY` deve ser gerada com `scripts/generate-secret-key.sh`
- O sistema impede inicialização se valores padrão forem detectados

## Primeira Alteração de Senha

O usuário admin criado no seed tem `fl_troca_senha=1`, exigindo alteração de senha no primeiro login.

## HTTPS Obrigatório

O Caddy redireciona automaticamente HTTP → HTTPS e gerencia certificados SSL via Let's Encrypt.

## Apenas o Proxy Exposto

Apenas o container Caddy expõe portas 80 e 443 à internet. Backend e frontend são acessíveis apenas pela rede interna Docker.

## Volumes Persistentes

Dados do PostgreSQL e certificados do Caddy são armazenados em volumes Docker, preservados após reinício/recriação de containers.

## Checklist de Segurança

- [ ] `SECRET_KEY` gerada com `scripts/generate-secret-key.sh`
- [ ] `ADMIN_PASSWORD` diferente de `admin`
- [ ] `CORS_ORIGINS` restrito ao domínio real
- [ ] `APP_ENV=production`
- [ ] HTTPS funcionando (cadeado no navegador)
- [ ] Backups agendados
- [ ] Senha do admin alterada no primeiro login
