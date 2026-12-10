---
title: Ambiente de desenvolvimento
---

# Ambiente de desenvolvimento

## Requisitos

- Node.js 20 ou superior compatível com as dependências e npm.
- Python 3.11 para o backend.
- Docker e Docker Compose para executar a pilha em containers.

## Executar com Docker

Na raiz do repositório:

```bash
docker compose up --build
```

O frontend responde em `http://localhost:8080`, a documentação em `http://localhost:8080/docs/` e o backend em `http://localhost:8000`. O Compose de desenvolvimento usa SQLite persistido em `backend/data`.

## Frontend com atualização automática

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

A aplicação abre em `http://localhost:5173`. `VITE_API_URL` é a origem do backend, por exemplo `http://localhost:8000`; o cliente acrescenta `/api/v1`. Para usar o proxy local do Vite, deixe a variável vazia e confira o destino em `vite.config.ts` (porta 8001 na configuração atual).

## Backend sem container

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
mkdir -p data
uvicorn app.main:app --reload --port 8000
```

Configure `SECRET_KEY`, banco e origens CORS antes do uso. A geração de PDF depende das bibliotecas nativas do WeasyPrint; o `backend/Dockerfile` e o workflow de CI listam as dependências utilizadas pelo projeto. Para PostgreSQL, aplique `alembic upgrade head` com o banco correto selecionado.

## Documentação local

```bash
cd website
npm ci
npm run start
```

Acesse `http://localhost:3000/docs/`. O site da documentação é independente do servidor Vite durante o desenvolvimento.

## Build integrado

Depois de instalar as dependências de `frontend` e `website`:

```bash
cd frontend
npm run build:site
```

O resultado fica em `frontend/dist`, com a documentação em `frontend/dist/docs`. Use `npm run preview` para conferir o artefato integrado.
