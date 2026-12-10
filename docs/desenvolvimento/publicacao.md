---
title: Publicação do site e documentação
---

# Publicação do site e documentação

## Por que a documentação não aparecia

O frontend era compilado sozinho. O diretório `website` tinha seu próprio build e workflow de GitHub Pages, mas não era incluído no domínio principal. O fallback da aplicação encaminhava `/docs` para `index.html`. Além disso, a configuração combinava um `baseUrl` terminado em `/docs/` com `routeBasePath: /docs`, duplicando o segmento.

## Publicação integrada

`npm run build:site`, na pasta `frontend`, compila Vite e Docusaurus e copia o resultado para `dist/docs`. A documentação usa `baseUrl: /docs/` e `routeBasePath: /`.

### Vercel

Use `frontend` como Root Directory. Habilite a inclusão de arquivos fora do Root Directory nas configurações do projeto, pois o build lê `../website`, `../docs` e `../scripts`. O `frontend/vercel.json` instala as dependências da documentação e executa o build integrado. Remova overrides de build incompatíveis no painel.

As rotas servem arquivos estáticos primeiro, retornam a página 404 da documentação para caminhos desconhecidos sob `/docs` e só então aplicam o fallback React. Faça um novo deployment do commit para publicar a correção.

### Docker e Nginx

Os arquivos Compose usam a raiz do repositório como contexto do frontend. A imagem inclui ambos os builds. O Nginx trata `/docs/` como conteúdo estático, com 404 próprio.

```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build frontend
```

### GitHub Pages

O workflow separado continua disponível com `DOCUSAURUS_URL=https://rhenanteix.github.io` e `DOCUSAURUS_BASE_URL=/audiogram/`. Nesse destino, a introdução fica na raiz `/audiogram/`.

## Verificar após publicar

- `/docs/` abre a introdução sem login.
- `/docs/guias/audiometria/` funciona por acesso direto e recarregamento.
- Uma URL inexistente sob `/docs/` retorna 404.
- CSS, JavaScript e imagens carregam sob `/docs/`.
- O link Documentação no cabeçalho e no rodapé abre o site estático.
- Login e rotas da aplicação continuam funcionando.

## Limite entre documentação e API

O Swagger continua no backend. Não encaminhe o `/docs` do domínio principal para o FastAPI: esse caminho pertence à central de documentação do projeto.
