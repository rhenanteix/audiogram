---
sidebar_position: 2
---

# Pré-requisitos

Antes de instalar o Audiogram em produção, certifique-se de que o servidor atende aos requisitos abaixo.

## Servidor (VPS)

| Requisito | Mínimo | Recomendado |
|-----------|--------|-------------|
| Sistema operacional | Linux (Ubuntu 22.04+, Debian 12+) | Ubuntu 24.04 LTS |
| CPU | 2 vCPUs | 4 vCPUs |
| Memória RAM | 4 GB | 8 GB |
| Armazenamento | 50 GB SSD | 100 GB SSD |
| Docker Engine | 24.x+ | 26.x+ |
| Docker Compose | v2+ | v2+ |

## Domínio e DNS

Você precisa de um domínio próprio (ex: `audiogram.seudominio.com.br`) com um registro **A** apontando para o IP público do VPS.

```text
Tipo: A
Nome: audiogram (ou @ para raiz)
Valor: IP_PUBLICO_DO_SEU_VPS
TTL: 3600
```

O Caddy solicitará automaticamente um certificado SSL da Let's Encrypt para este domínio.

## Portas de Rede

Certifique-se de que as seguintes portas estão abertas no firewall do VPS:

| Porta | Protocolo | Serviço |
|-------|-----------|---------|
| 80 | TCP | HTTP (redirecionado para HTTPS) |
| 443 | TCP | HTTPS |
| 22 | TCP | SSH (administração) |

As portas 8000 (backend) e 8080 (frontend) são apenas internas da rede Docker e **não** devem ser expostas à internet.

## Variáveis de Ambiente Obrigatórias

Antes de iniciar, gere os seguintes valores:

| Variável | Como gerar |
|----------|------------|
| `SECRET_KEY` | `./scripts/generate-secret-key.sh` |
| `ADMIN_PASSWORD` | Senha forte (mínimo 12 caracteres) |
| `POSTGRES_PASSWORD` | Senha forte para o banco |
| `CORS_ORIGINS` | `["https://seudominio.com.br"]` |
