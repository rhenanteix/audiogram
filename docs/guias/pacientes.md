---
title: Pacientes e histórico
---

# Pacientes e histórico

O cadastro é a referência para os registros longitudinais. Antes de criar um paciente, pesquise os registros existentes e confirme sua identificação.

## Cadastro

A API de pacientes permite listar, criar, consultar e atualizar registros. Utilize os campos apresentados pela interface; os requisitos e tipos estão definidos em `backend/app/schemas` e no OpenAPI da instalação.

## Acompanhamento longitudinal

Cada paciente pode ter uma linha do tempo, histórico e comparação de avaliações. O módulo também inclui:

- Queixas para contextualizar o atendimento.
- Retornos para acompanhamento.
- Encaminhamentos e seu histórico.
- Planos de acompanhamento.

Abra o cadastro do paciente e consulte as seções correspondentes. Revise datas e identificação antes de incluir registros.

## Consultar por API

Use `GET /api/v1/pacientes/{id_paciente}/timeline` para a linha do tempo, `/historico` para o histórico e `/comparacao` para comparações. Todos esses recursos devem usar o token e o contexto da mesma clínica.

## Exclusões e correções

A disponibilidade de exclusão depende das permissões e regras do endpoint. Confirme o paciente e o registro antes de excluir. Para correções de dados cadastrais, prefira a atualização do registro existente à criação de uma segunda ficha.
