---
title: Arquitetura do projeto
---

# Arquitetura do projeto

## Componentes

| Camada | Tecnologia | Responsabilidade |
| --- | --- | --- |
| Interface | React 18, TypeScript, Vite, Ant Design, Recharts | Fluxos clínicos e audiogramas |
| API | Python, FastAPI, Pydantic | Contratos, autenticação e regras de acesso |
| Persistência | SQLAlchemy, Alembic | Modelos, consultas e migrações |
| Banco | SQLite local; PostgreSQL em produção | Persistência de dados |
| Laudos | WeasyPrint e Matplotlib | Documentos PDF |
| Documentação | Docusaurus 3 | Guias estáticos e navegação |
| Infraestrutura | Docker Compose, Nginx, Caddy | Containers, proxy e HTTPS |

## Organização

- `frontend/src/pages`: páginas e fluxos da aplicação.
- `frontend/src/components`: componentes compartilhados e formulários.
- `frontend/src/api`: cliente HTTP e serviços.
- `backend/app/api/v1`: endpoints registrados no roteador.
- `backend/app/schemas`: validação dos dados de entrada e saída.
- `backend/app/db`: modelos, repositórios e inicialização.
- `backend/app/pdf`: geração de documentos.
- `backend/app/ee`: integrações condicionadas a recursos Enterprise.
- `docs`: conteúdo editorial; `website`: configuração e tema da documentação.

## Fluxo de requisição

O frontend envia token e contexto da clínica ao cliente HTTP. O backend resolve autenticação e permissões, consulta os repositórios e retorna dados serializados. O banco armazena as entidades associadas ao contexto da instalação.

## Conteúdo estático

O build integrado gera a aplicação Vite e copia o site Docusaurus para `/docs`. Essas páginas podem ser servidas sem iniciar a API. As rotas clínicas continuam dependentes do backend.

## Evolução

Ao alterar contratos, atualize schemas, clientes e documentação. Para mudanças de persistência, crie migrações Alembic e verifique o caminho de atualização em uma cópia de teste do banco.
