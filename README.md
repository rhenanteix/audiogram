# Audiogram — Software de Laudos Audiométricos (White Label)

Sistema focado exclusivamente em **audiometria**, estruturado como software de **white label** multi-tenant. Cada clínica (tenant) possui dados isolados, branding próprio (logo, cores, nome fantasia) e acesso independente.

---

## 🎯 Escopo

O projeto é deliberadamente enxuto e dedicado a exames audiométricos:

- **Audiometria Tonal e Vocal:** Captura de limiares por via aérea e óssea (OD/OE), plotagem automática do audiograma, logoaudiometria, mascaramento e geração de laudo em PDF.
- **Multi-tenancy / White label:** Isolamento de dados por clínica (tenant) com branding customizável via API.
- **Autenticação e RBAC:** Perfis `ADMIN`, `SUPERVISOR`, `COORDENADOR`, `OPERADOR`, `CONSULTA` com controle de gravação e leitura.
- **Dashboard:** Indicadores de exames realizados e pendentes por tenant.

Módulos que foram removidos intencionalmente (não fazem mais parte do escopo): Projeto Terapêutico Singular (PTS), Psicologia, Psicopedagogia, Imitanciometria e Consulta Gerencial administrativa.

---

## 🏗️ Arquitetura

- **Frontend:** React + TypeScript + Vite + Ant Design + Recharts (audiograma).
- **Backend:** Python + FastAPI + SQLAlchemy + SQLite (por padrão) + WeasyPrint/Matplotlib (PDF do laudo).
- **Reverse proxy:** Nginx (frontend) roteando `/api/` para o backend.
- **Orquestração:** Docker Compose.

### Multi-tenancy (white label)

Cada requisição ao backend deve incluir o header `X-Tenant-ID` com o slug da clínica (padrão: `clinica`). O endpoint `GET /api/v1/tenants/branding` retorna os dados de branding (nome, cores, logo) que o frontend aplica dinamicamente.

---

## 🚀 Início rápido

### Com Docker Compose

```bash
docker compose up --build
```

- Backend: `http://localhost:8000` (docs em `/docs`)
- Frontend: `http://localhost:8080`

### Variáveis de ambiente

Copie os exemplos e ajuste:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Principais variáveis:

| Variável | Padrão | Descrição |
|---|---|---|
| `APP_NAME` | Audiogram | Nome da aplicação exibido |
| `APP_SHORT_NAME` | audiogram | Identificador curado |
| `DEFAULT_TENANT_SLUG` | clinica | Slug do tenant padrão |
| `TENANT_HEADER` | X-Tenant-ID | Header de identificação do tenant |
| `SECRET_KEY` | dev-secret-key-change-me | Chave JWT (defina uma forte em produção) |
| `DATABASE_URL` | sqlite:////app/data/audiogram.db | Banco de dados (Postgres em produção) |
| `AUDIOGRAM_LICENSE_KEY` | (vazio) | Licença Enterprise (JWT). Vazio = Community single-tenant |
| `REQUIRE_EMAIL_VERIFICATION` | false | Exige verificação de e-mail no onboarding |
| `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASSWORD`/`SMTP_FROM` | (vazio) | SMTP para envio de e-mails |
| `APP_BASE_URL` | http://localhost:5173 | URL pública usada nos links de e-mail |
| `VITE_API_URL` | http://localhost:8000 | URL da API (frontend) |
| `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` | (vazio) | Analytics PostHog (frontend). Sem key = desativado |

---

## 🗄️ Banco de dados

O seed cria automaticamente:
- Tenant padrão (`clinica` — "Clínica Audiogram")
- Perfis de acesso (`ADMIN`, `SUPERVISOR`, `COORDENADOR`, `OPERADOR`, `CONSULTA`)
- Usuário admin (`admin` / `admin`)

Para criar novos tenants, use o endpoint `POST /api/v1/tenants/` ou insira diretamente na tabela `audiogram_tenants`.

### Produção (Render + Vercel)

- **Backend (Render):** configure `DATABASE_URL` (Postgres gerenciado), `SECRET_KEY` forte, `APP_BASE_URL` e `AUDIOGRAM_LICENSE_KEY` (licença Enterprise para multi-tenancy/White Label). Aplique as migrações no primeiro deploy:
  ```bash
  cd backend && alembic upgrade head
  ```
  Alternativa automática: defina `RUN_MIGRATIONS=true` para o backend aplicar `alembic upgrade head` no startup. Há um `render.yaml` de referência (Blueprint) com os env vars já mapeados.
- **Frontend (Vercel):** configure `VITE_API_URL` apontando para a API pública e, para analytics, `VITE_POSTHOG_KEY` e `VITE_POSTHOG_HOST`. Sem a key do PostHog o bundle sai sem tracking (comportamento esperado).
- **CI:** o workflow `.github/workflows/ci.yml` roda lint + typecheck + build do frontend e, no backend, aplica as migrações num Postgres efêmero e executa o `pytest`.

---

## 📦 Estrutura do repositório

```
sistema_audiometria/
├── docker-compose.yml          # Orquestração (backend + frontend)
├── backend/
│   ├── app/
│   │   ├── main.py             # App FastAPI
│   │   ├── config.py           # Config + branding white-label
│   │   ├── db/                 # Modelos, sessão, repositórios, seed
│   │   ├── api/v1/             # Rotas (auth, exames, home, tenants)
│   │   └── pdf/audiometria.py  # Geração de laudo PDF
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── contexts/           # Auth, Branding (white-label)
│   │   ├── api/                # Axios + serviços (tenant header automático)
│   │   ├── pages/              # Login, Home, Audiometria
│   │   ├── components/         # Layout, Sidebar, Header, Profile
│   │   ├── config/             # Menu (audiologia apenas)
│   │   └── types/              # Tipos TS (auth, audiometria)
│   ├── Dockerfile
│   └── .env.example
├── docs/
└── README.md
```

---

## 🔐 Autenticação

Login via `POST /api/v1/auth/token` (form `username`/`password`). O token JWT expira em 8 horas por padrão. O frontend armazena o token em `sessionStorage` e envia o header `X-Tenant-ID` em todas as chamadas.

---

## 🛠️ Scripts

Frontend:
- `npm run dev` — servidor de desenvolvimento (Vite)
- `npm run build` — build de produção
- `npm run lint` — lint ESLint

Backend:
- `uvicorn app.main:app --reload` — servidor de desenvolvimento

---

## 📄 Licença

AGPLv3 — GNU Affero General Public License v3. Consulte o arquivo [LICENSE](LICENSE).
