---
sidebar_position: 5
---

# Domínio e HTTPS

O Audiogram self-hosted utiliza **Caddy** como proxy reverso, que gerencia certificados SSL/TLS automaticamente via **Let's Encrypt**.

## Como Funciona

1. Caddy escuta nas portas 80 (HTTP) e 443 (HTTPS)
2. Requisições HTTP são automaticamente redirecionadas para HTTPS
3. Caddy solicita e renova certificados SSL da Let's Encrypt
4. Requisições para `/api/*` são proxyadas para o backend
5. Demais requisições são servidas pelo frontend

## Caddyfile

O arquivo `Caddyfile` na raiz do repositório configura o domínio:

```caddy
{$DOMAIN} {
    handle_path /api/* {
        reverse_proxy backend:8000
    }
    reverse_proxy frontend:8080
}
```

A variável `{$DOMAIN}` é substituída pelo valor de `DOMAIN` no `.env.prod`.

## Primeiro Acesso HTTPS

No primeiro acesso, a Let's Encrypt valida o domínio e emite o certificado. Isso pode demorar alguns segundos. Se o domínio não estiver apontando corretamente para o IP do VPS, a emissão falhará.

## Renovação Automática

O Caddy renova certificados automaticamente antes da expiração. Não é necessário intervenção manual.

## Solução de Problemas HTTPS

| Problema | Causa Provável | Solução |
|----------|---------------|---------|
| `ERR_CONNECTION_REFUSED` | Caddy não está rodando | `docker compose -f docker-compose.prod.yml logs caddy` |
| Certificado não emitido | DNS não aponta para o VPS | Verifique o registro A do domínio |
| Erro de certificado inválido | Domínio não corresponde | Confirme que `DOMAIN` no `.env.prod` está correto |
