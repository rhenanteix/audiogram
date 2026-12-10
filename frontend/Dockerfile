# ── Estágio 1: Build da aplicação React + TypeScript (Vite) ──────────────────
FROM docker.io/library/node:20-alpine AS builder

WORKDIR /app/frontend

# Instala dependências aproveitando o cache de camadas do Docker
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

# Copia o código-fonte e executa a compilação otimizada de produção
COPY frontend/ ./
COPY website/ /app/website/
COPY docs/ /app/docs/
COPY scripts/build-docs.mjs /app/scripts/build-docs.mjs
RUN npm ci --prefix /app/website
ARG VITE_API_URL=""
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build:site

# ── Estágio 2: Runtime seguro e leve com Nginx Unprivileged (Non-Root) ───────
FROM docker.io/nginxinc/nginx-unprivileged:1.27-alpine AS production

# Endereço padrão do container do backend na rede interna do Docker
# (pode ser sobrescrito via variável de ambiente no docker-compose)
ENV BACKEND_UPSTREAM=http://backend:8000

# Copia o template de configuração (processado automaticamente com envsubst pelo entrypoint oficial)
COPY frontend/nginx/default.conf.template /etc/nginx/templates/default.conf.template

# Copia apenas os artefatos estáticos compilados com permissão do usuário não-root (nginx)
COPY --from=builder --chown=nginx:nginx /app/frontend/dist /usr/share/nginx/html

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1
