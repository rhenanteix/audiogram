---
title: API e autenticação
---

# API e autenticação

A API FastAPI utiliza o prefixo `/api/v1`. O contrato completo de campos, parâmetros, respostas e validações é gerado pela aplicação em execução.

## OpenAPI e Swagger

No ambiente local, acesse `http://localhost:8000/docs` para Swagger e `http://localhost:8000/openapi.json` para o contrato. Esses endereços pertencem ao **backend**. O `/docs` do site público apresenta esta documentação; não é o Swagger.

Em produção, use o endereço de backend configurado pelo operador. Não suponha que `/api/docs` esteja publicado pelo proxy.

## Autenticar

Envie as credenciais como formulário, não como JSON:

```bash
curl -X POST http://localhost:8000/api/v1/auth/token \
  -H 'X-Tenant-ID: clinica' \
  --data-urlencode 'username=SEU_USUARIO' \
  --data-urlencode 'password=SUA_SENHA'
```

Extraia `access_token` da resposta e envie nas próximas chamadas:

```bash
curl http://localhost:8000/api/v1/exames/dashboard/stats \
  -H 'Authorization: Bearer SEU_TOKEN' \
  -H 'X-Tenant-ID: clinica'
```

A expiração é configurada por `ACCESS_TOKEN_EXPIRE_MINUTES` (480 minutos no exemplo). Não inclua senhas, tokens ou dados de pacientes em issues e logs compartilhados.

## Contexto e permissões

Use o slug da clínica no header `X-Tenant-ID`. Permissões de gravação e licenciamento são verificadas no backend. Um token de outra clínica não deve ser reutilizado.

## Respostas de erro

| Status | Verificação sugerida |
| --- | --- |
| 401 | Token ausente, expirado, inválido ou incompatível com a clínica |
| 403 | Perfil ou recurso sem autorização |
| 404 | Recurso ou clínica não encontrado |
| 422 | Campos, tipos ou parâmetros inválidos |
| 500 | Consulte os logs do backend sem expor dados sensíveis |

## Integração

Consulte o [catálogo de endpoints](endpoints.md) e valide o contrato na mesma versão de backend usada pela integração. Faça testes com dados fictícios antes de conectar a operação real.
