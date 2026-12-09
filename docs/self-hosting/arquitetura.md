---
sidebar_position: 1
---

# Visão Geral da Arquitetura

O Audiogram pode ser implantado em produção de duas formas:

1. **Render + Vercel (gerenciado):** Recomendado para quem não quer gerenciar infraestrutura.
2. **Self-hosted em VPS (Docker Compose):** Recomendado para quem quer controle total dos dados e hospedagem própria.

## Arquitetura Self-Hosted

A instalação self-hosted utiliza **Docker Compose** com os seguintes serviços:

```mermaid
graph TD
    User[Usuário / Clínica] -->|HTTPS| Caddy[Caddy Proxy Reverso]
    Caddy -->|/api| Backend[Backend FastAPI]
    Caddy -->|Static| Frontend[Frontend React + Nginx]
    Backend --> PostgreSQL[(PostgreSQL 16)]
    Backend --> Volumes[Volumes Persistentes]
    
    style Caddy fill:#f9f,stroke:#333
    style Backend fill:#bbf,stroke:#333
    style Frontend fill:#bbf,stroke:#333
    style PostgreSQL fill:#dfd,stroke:#333
```

### Serviços

| Serviço | Imagem | Porta | Descrição |
|---------|--------|-------|-----------|
| **Caddy** | `caddy:2-alpine` | 80, 443 | Proxy reverso com HTTPS automático (Let's Encrypt) |
| **Frontend** | `audiogram-frontend:prod` | 8080 (interna) | React + Nginx, serve assets estáticos |
| **Backend** | `audiogram-backend:prod` | 8000 (interna) | FastAPI + SQLAlchemy + PostgreSQL |
| **PostgreSQL** | `postgres:16-alpine` | 5432 (interna) | Banco de dados principal |

### Rede e Volumes

- **Rede interna** (`audiogram-net`): Apenas os containers se comunicam entre si. O Caddy é o único exposto à internet.
- **Volumes persistentes:**
  - `postgres_data`: Dados do PostgreSQL (preservados após reinício/recriação)
  - `caddy_data` / `caddy_config`: Certificados SSL e configuração do Caddy
  - `backend_data`: Dados temporários do backend (uploads, exports)

### Fluxo de Requisição

1. Usuário acessa `https://seudominio.com.br`
2. Caddy termina TLS (HTTPS) e encaminha para o serviço adequado
3. Requisições para `/api/*` vão para o backend FastAPI
4. Demais requisições vão para o frontend React
5. Backend conecta ao PostgreSQL via rede interna Docker
