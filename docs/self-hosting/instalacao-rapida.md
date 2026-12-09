---
sidebar_position: 3
---

# Instalação Rápida

Este guia instala o Audiogram em um VPS limpo com Docker Compose, PostgreSQL, Caddy e HTTPS automático.

## 1. Preparar o Servidor

```bash
# Atualizar o sistema
sudo apt update && sudo apt upgrade -y

# Instalar Docker Engine
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Fazer logout e login novamente para aplicar o grupo docker
```

## 2. Clonar o Repositório

```bash
git clone https://github.com/rhenanteix/audiogram.git
cd audiogram
```

## 3. Configurar Variáveis de Ambiente

```bash
cp .env.prod.example .env.prod
```

Edite `.env.prod` com seus valores reais:

```bash
DOMAIN=audiogram.seudominio.com.br
APP_BASE_URL=https://audiogram.seudominio.com.br
POSTGRES_PASSWORD=sua_senha_forte_aqui
SECRET_KEY=$(./scripts/generate-secret-key.sh | grep SECRET_KEY | cut -d= -f2)
ADMIN_PASSWORD=sua_senha_admin_forte_aqui
CORS_ORIGINS=["https://audiogram.seudominio.com.br"]
```

> **Nunca comite o `.env.prod` com valores reais.** Ele está no `.gitignore`.

## 4. Iniciar a Pilha

```bash
./scripts/start.sh
```

O script irá:
- Fazer build das imagens Docker
- Iniciar PostgreSQL, backend, frontend e Caddy
- Aplicar migrações Alembic automaticamente
- Criar o tenant padrão e o usuário admin

## 5. Verificar a Instalação

```bash
./scripts/verify.sh
```

Acesse `https://seudominio.com.br` e faça login com:
- **Usuário:** `admin`
- **Senha:** a senha definida em `ADMIN_PASSWORD`

> ⚠️ No primeiro login, o sistema exigirá a alteração da senha.

## 6. Primeiro Acesso

Após o login, você será redirecionado para a tela de alteração de senha. Defina uma nova senha segura antes de continuar usando o sistema.
