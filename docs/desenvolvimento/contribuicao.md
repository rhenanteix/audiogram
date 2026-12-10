---
title: Contribuição e qualidade
---

# Contribuição e qualidade

## Preparar uma mudança

1. Abra uma branch a partir da versão que deseja alterar.
2. Reproduza o problema com dados fictícios.
3. Implemente a alteração e atualize os guias afetados.
4. Execute as verificações relacionadas.
5. Descreva o comportamento anterior, o resultado e a validação no pull request.

## Verificações

```bash
# Na pasta frontend
npm run lint
npm run build:site

# Na pasta backend, com banco de testes configurado
alembic upgrade head
python -m pytest -q
```

O frontend também declara `npm run test:e2e`; consulte `playwright.config.ts` e prepare o ambiente exigido pelos testes antes de executá-los. O CI verifica frontend e backend com PostgreSQL.

## Editar documentação

Os guias publicados ficam em `docs/guias`, `docs/api`, `docs/desenvolvimento` e `docs/self-hosting`. A entrada é `docs/introducao.mdx`. Ao criar uma página, adicione-a em `website/sidebars.js`.

O build falha em links quebrados. Não publique arquivos clínicos, credenciais ou documentos internos; a configuração usa uma lista explícita de diretórios públicos.

## Reportar problemas

Informe passos para reprodução, versão, comportamento esperado e logs sanitizados no [GitHub](https://github.com/rhenanteix/audiogram/issues). Para uma vulnerabilidade, evite detalhes exploráveis em uma issue pública e contate os mantenedores.

## Licença

O repositório inclui a licença AGPLv3 em `LICENSE`. Consulte o texto da licença e os termos aplicáveis aos recursos Enterprise antes de distribuir uma alteração.
