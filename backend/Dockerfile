FROM python:3.11-slim-bookworm

# Evitar prompts interativos durante o apt-get
ENV DEBIAN_FRONTEND=noninteractive

# Libs nativas do WeasyPrint (PDF) e matplotlib
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libpango-1.0-0 \
    libpangoft2-1.0-0 \
    libharfbuzz0b \
    libfontconfig1 \
    libcairo2 \
    fonts-liberation \
    && rm -rf /var/lib/apt/lists/*

# Diretório de trabalho da aplicação
WORKDIR /app

# Instalação das dependências Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copia o código fonte para a imagem Docker
COPY . .

# Diretório de dados (SQLite/Postgres)
RUN mkdir -p /app/data

# Entrypoint de produção (aguarda Postgres, roda migrações, inicia API)
COPY entrypoint-prod.sh /app/entrypoint-prod.sh
RUN chmod +x /app/entrypoint-prod.sh

# Expõe a porta da API
EXPOSE 8000

# Comando para iniciar o servidor web (uso padrão: entrypoint-prod.sh)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]