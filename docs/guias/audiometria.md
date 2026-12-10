---
title: Audiometria e laudos
---

# Audiometria e laudos

O módulo reúne o registro do exame, audiograma e geração de laudos. O backend está em `backend/app/api/v1/exames.py` e a geração de PDF em `backend/app/pdf/audiometria.py`.

## Registrar o exame

Selecione o paciente e preencha os dados de atendimento. Registre os limiares por frequência e orelha (OD/OE), por via aérea e óssea, conforme a avaliação realizada. Preencha os campos de audiometria vocal, mascaramento e observações aplicáveis ao atendimento.

O audiograma acompanha os valores informados. Confira os dados antes de salvar: a visualização não substitui a revisão do profissional responsável.

## Salvar e revisar

A API oferece criação e atualização do exame. Após salvar, consulte o registro para confirmar os dados persistidos. Se a conexão falhar, confira o histórico antes de repetir a criação e produzir duplicatas.

## Finalizar e emitir PDF

A finalização e a geração do laudo são operações distintas na API:

| Operação | Endpoint |
| --- | --- |
| Consultar exame | `GET /api/v1/exames/{id_exame}` |
| Finalizar | `POST /api/v1/exames/{id_exame}/finalizar` |
| Gerar laudo | `POST /api/v1/exames/{id_exame}/laudo` |
| Listar laudos | `GET /api/v1/exames/{id_exame}/laudos` |
| Último laudo | `GET /api/v1/exames/{id_exame}/ultimo-laudo` |

Confira o PDF antes de compartilhar. A personalização e a marca do documento dependem do licenciamento da instalação.

## Corrigir um registro

Utilize o fluxo de alteração disponível para o estado atual do exame. A API disponibiliza `PATCH /api/v1/exames/audiometria/{id_exame}/alterar`; consulte o esquema OpenAPI para o corpo exigido. Evite editar diretamente o banco para corrigir um atendimento.
