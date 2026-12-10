---
title: Clínicas, permissões e licenças
---

# Clínicas, permissões e licenças

## Contexto da clínica

O header `X-Tenant-ID` identifica a clínica pelo slug. O valor padrão é configurado por `DEFAULT_TENANT_SLUG`. O frontend envia esse contexto nas requisições e o backend verifica sua compatibilidade com o token quando informado.

## Perfis de acesso

O sistema possui perfis `ADMIN`, `SUPERVISOR`, `COORDENADOR`, `OPERADOR` e `CONSULTA`. As permissões específicas são definidas nas dependências de cada rota. A dependência `require_escrita` bloqueia gravações do perfil `CONSULTA`; operações administrativas podem exigir perfis específicos.

## Branding

`GET /api/v1/tenants/branding` fornece a identidade visual da clínica. A API de tenants permite operações administrativas conforme permissão e licença. Não use alterações diretas no banco como procedimento normal de configuração.

## Community e Enterprise

Sem licença válida, o backend opera no modo Community com uma clínica. As flags Enterprise implementadas são `white_label`, `multi_tenancy`, `audit_log` e `webhooks`. A disponibilidade depende das features presentes na licença, e não apenas do nome do plano.

Use `GET /api/v1/system/features` para consultar os recursos efetivos. As regras estão em `backend/app/core/licensing.py`.

## Auditoria e integrações

Os módulos de auditoria e webhooks estão em `backend/app/ee`. A emissão de eventos depende da feature correspondente e dos pontos de integração implementados. Não presuma que todo módulo produz o mesmo conjunto de eventos.

## Operação

Defina responsáveis por acessos, backups e atualizações. Consulte os guias de [segurança](../self-hosting/seguranca.md) e [backups](../self-hosting/backups.md) para os procedimentos da infraestrutura.
