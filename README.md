<div align="center">

# Audiogram

**Plataforma de audiometria, acompanhamento de pacientes e laudos digitais.**

Código aberto, implantação própria e identidade visual por clínica.

[Site](https://audiogram.ribeiraconnect.com.br/) · [Documentação](https://audiogram.ribeiraconnect.com.br/docs/) · [Instalação](docs/self-hosting/instalacao-rapida.md) · [Reportar problema](https://github.com/rhenanteix/audiogram/issues)

</div>

---

## Visão geral

O Audiogram organiza a rotina de avaliações auditivas em uma aplicação web: cadastro de pacientes, registro de exames, visualização de audiogramas e emissão de laudos PDF. O projeto inclui uma API FastAPI, uma interface React e documentação mantida junto ao código.

A instalação Community opera com uma clínica. Recursos como multiclínicas, white label, auditoria e webhooks dependem das permissões e funcionalidades habilitadas pela licença Enterprise.

## Funcionalidades

| Área | Recursos implementados |
| --- | --- |
| Audiometria | Registro tonal e vocal, limiares por via aérea e óssea, audiograma, finalização e laudos PDF |
| Pacientes | Cadastro, histórico longitudinal, linha do tempo e comparação de avaliações |
| Acompanhamento | Queixas, retornos, encaminhamentos e planos de acompanhamento |
| Avaliações complementares | Prontuários clínicos, triagem auditiva e imitanciometria |
| Reabilitação | Dispositivos auditivos, adaptações, ajustes, devoluções, questionários e revisões |
| Administração | Autenticação JWT, perfis de acesso, contexto e branding da clínica |
| Integração | API REST com contrato OpenAPI; recursos Enterprise condicionados ao licenciamento |

A disponibilidade de operações na interface depende da versão, do perfil e da configuração da instalação. Consulte a [documentação da plataforma](docs/guias/primeiros-passos.md) para os fluxos e o [catálogo de endpoints](docs/api/endpoints.md) para a API atual.

## Início rápido

### Executar com Docker

Requisitos: Git, Docker Engine e Docker Compose.

```bash
git clone https://github.com/rhenanteix/audiogram.git
cd audiogram
docker compose up --build
```

| Serviço | Endereço local |
| --- | --- |
| Aplicação | http://localhost:8080 |
| Documentação do projeto | http://localhost:8080/docs/ |
| Backend | http://localhost:8000 |
| Swagger da API | http://localhost:8000/docs |

O Compose de desenvolvimento utiliza SQLite e persiste seus dados em `backend/data`. Esse ambiente é destinado a desenvolvimento e avaliação; configure PostgreSQL, segredos e backups para produção.

### Desenvolvimento sem containers

Consulte o [guia de ambiente](docs/desenvolvimento/ambiente.md) para preparar o backend Python e suas dependências nativas. Para iniciar a interface:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Defina `VITE_API_URL` como a origem do backend, por exemplo `http://localhost:8000`. O cliente acrescenta `/api/v1`; não inclua esse sufixo na variável. Com a variável vazia, confira o proxy de desenvolvimento em `frontend/vite.config.ts`.

## Documentação

A central pública fica em **[/docs/](https://audiogram.ribeiraconnect.com.br/docs/)** no mesmo domínio da aplicação.

| Público | Comece aqui |
| --- | --- |
| Equipe clínica | [Primeiros passos](docs/guias/primeiros-passos.md), [audiometria](docs/guias/audiometria.md), [pacientes](docs/guias/pacientes.md) |
| Administradores | [Clínicas e permissões](docs/guias/administracao.md) |
| Infraestrutura | [Instalação](docs/self-hosting/instalacao-rapida.md), [configuração](docs/self-hosting/configuracao.md), [backups](docs/self-hosting/backups.md) |
| Integrações | [Autenticação](docs/api/visao-geral.md), [endpoints](docs/api/endpoints.md) |
| Desenvolvedores | [Ambiente](docs/desenvolvimento/ambiente.md), [arquitetura](docs/desenvolvimento/arquitetura.md), [contribuição](docs/desenvolvimento/contribuicao.md) |
| Publicação | [Build integrado, Vercel, Docker e GitHub Pages](docs/desenvolvimento/publicacao.md) |

Para editar os guias com atualização automática:

```bash
cd website
npm ci
npm run start
```

A documentação abre em `http://localhost:3000/docs/`. O conteúdo público é selecionado explicitamente na configuração; arquivos clínicos e documentos internos não são publicados.

## Build e publicação

Instale as dependências dos dois projetos e gere o artefato integrado:

```bash
npm ci --prefix frontend
npm ci --prefix website
npm run build:site --prefix frontend
```

O resultado fica em `frontend/dist`: a aplicação na raiz e a documentação em `docs/`. `npm run build` no frontend continua disponível para compilar apenas a aplicação.

- **Vercel:** use `frontend` como Root Directory e permita o acesso a arquivos fora desse diretório. O `frontend/vercel.json` executa o build integrado e preserva as rotas estáticas de documentação antes do fallback React.
- **Docker:** o Dockerfile do frontend usa a raiz do repositório como contexto; os arquivos Compose já incluem essa configuração.
- **GitHub Pages:** o workflow separado publica a documentação com base `/audiogram/`.

A configuração só entra no domínio público após um novo deployment. Consulte o [guia de publicação](docs/desenvolvimento/publicacao.md) para validar rotas, recursos estáticos e páginas inexistentes.

## Produção self-hosted

A pilha de referência usa PostgreSQL 16, FastAPI, Nginx e Caddy para HTTPS.

```bash
cp .env.prod.example .env.prod
# Configure domínio, banco, segredos e demais variáveis antes de iniciar.
./scripts/start.sh
```

Siga o [guia completo de instalação](docs/self-hosting/instalacao-rapida.md). Revise também [segurança](docs/self-hosting/seguranca.md), [backups](docs/self-hosting/backups.md), [atualizações](docs/self-hosting/atualizacao.md) e [solução de problemas](docs/self-hosting/solucao-problemas.md).

Como alternativa, `render.yaml` fornece uma referência para o backend no Render, com frontend na Vercel. Configure a origem pública da API e CORS de acordo com os domínios utilizados.

## Configuração essencial

| Variável | Finalidade |
| --- | --- |
| `DATABASE_URL` | Conexão SQLAlchemy; SQLite local ou PostgreSQL em produção |
| `SECRET_KEY` | Assinatura dos tokens; defina um segredo próprio |
| `CORS_ORIGINS` | Lista JSON de origens permitidas |
| `APP_BASE_URL` | URL pública usada nos links enviados por e-mail |
| `DEFAULT_TENANT_SLUG` | Slug da clínica padrão |
| `TENANT_HEADER` | Header de contexto; padrão `X-Tenant-ID` |
| `AUDIOGRAM_LICENSE_KEY` | Licença opcional; sem licença válida, modo Community |
| `RUN_MIGRATIONS` | Aplicação de migrações no startup |
| `SMTP_*` | Configuração de envio de e-mail |
| `VITE_API_URL` | Origem da API; vazia para requisições no mesmo domínio |
| `VITE_POSTHOG_KEY` / `VITE_POSTHOG_HOST` | Analytics opcional do frontend |

Use `backend/.env.example`, `frontend/.env.example` e `.env.prod.example` como referências. Nunca versione credenciais reais. Variáveis `VITE_*` são incorporadas ao bundle público e não devem conter segredos.

## Arquitetura

| Camada | Tecnologias |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Ant Design, Recharts |
| Backend | Python, FastAPI, SQLAlchemy, Alembic |
| Dados | SQLite para desenvolvimento; PostgreSQL para produção |
| Laudos | WeasyPrint e Matplotlib |
| Documentação | Docusaurus 3 |
| Infraestrutura | Docker Compose, Nginx e Caddy |

```text
.
├── backend/                 # API, modelos, migrações, testes e geração de PDF
├── frontend/                # Interface React e configuração Nginx/Vercel
├── docs/                    # Guias públicos e registros internos do projeto
├── website/                 # Site Docusaurus: tema, navegação e configuração
├── scripts/                 # Operação e build integrado da documentação
├── .github/workflows/       # CI e publicação no GitHub Pages
├── docker-compose.yml       # Ambiente local
├── docker-compose.prod.yml  # Pilha de produção
├── Caddyfile                # Proxy e HTTPS
└── render.yaml              # Referência de implantação do backend
```

## API e acesso

O backend expõe `/api/v1`. O login usa `POST /api/v1/auth/token` com formulário `username` e `password`. Requisições autenticadas enviam `Authorization: Bearer <token>` e o contexto da clínica em `X-Tenant-ID`.

O frontend mantém o token em `sessionStorage`. As permissões são verificadas no backend; o header da clínica não substitui autenticação. Consulte o [guia da API](docs/api/visao-geral.md) para exemplos e tratamento de erros.

## Qualidade e contribuição

```bash
# Frontend e documentação
npm run lint --prefix frontend
npm run build:site --prefix frontend
node scripts/check-docs.mjs

# Backend, com ambiente e banco de testes configurados
cd backend
alembic upgrade head
python -m pytest -q
```

O CI verifica lint, compilação, documentação, migrações e testes do backend com PostgreSQL. Antes de abrir um pull request, descreva o problema, o comportamento resultante e como a mudança foi validada. Consulte o [guia de contribuição](docs/desenvolvimento/contribuicao.md).

## Licença

O projeto inclui a **GNU Affero General Public License v3.0 (AGPLv3)**. Consulte [LICENSE](LICENSE) para os termos completos. Funcionalidades Enterprise estão sujeitas ao licenciamento aplicável.
