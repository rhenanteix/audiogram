---
title: Avaliações e reabilitação
---

# Avaliações e reabilitação

Além da audiometria, o roteador atual registra módulos complementares. A existência de um endpoint não implica que todas as suas operações estejam disponíveis em todas as telas.

## Prontuários clínicos

O módulo `/api/v1/prontuarios` permite consultar modelos, criar e atualizar prontuários, finalizar e gerar laudos. Consulte o tipo de modelo suportado antes de iniciar o registro.

## Triagem auditiva

O módulo `/api/v1/triagens` inclui criação, consulta por paciente, atualização e correção. Use o fluxo de correção para registros que necessitem revisão, conforme as regras de estado da API.

## Imitanciometria

O módulo `/api/v1/imitanciometrias` registra avaliações e permite consultar registros por paciente. Os formulários e esquemas do backend são a referência para os campos aceitos.

## Dispositivos e reabilitação

O módulo `/api/v1/dispositivos` abrange dispositivos auditivos, status e histórico, adaptações, ajustes, devoluções e acompanhamentos subjetivos. Também há questionários, aplicações, respostas e revisões.

Associe cada registro ao paciente correto. Consulte o [catálogo de endpoints](../api/endpoints.md) para identificar as operações implementadas e o OpenAPI para os campos de cada operação.
