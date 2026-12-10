---
title: Catálogo de endpoints
---

# Catálogo de endpoints

Este catálogo foi extraído dos decorators de rota em `backend/app/api/v1`. Para campos, parâmetros, respostas e permissões, consulte o Swagger da sua instalação e o arquivo indicado.

## auth

Fonte: `backend/app/api/v1/auth.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `POST` | `/api/v1/auth/token` | `login` |
| `POST` | `/api/v1/auth/change-password` | `change_password` |
| `GET` | `/api/v1/auth/me` | `get_me` |
| `PUT` | `/api/v1/auth/me` | `update_me` |
| `PATCH` | `/api/v1/auth/me` | `patch_me` |
| `POST` | `/api/v1/auth/register` | `register_user` |

## contato

Fonte: `backend/app/api/v1/contato.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `POST` | `/api/v1/contato` | `criar_contato` |

## dispositivos

Fonte: `backend/app/api/v1/dispositivos.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `POST` | `/api/v1/dispositivos` | `criar_dispositivo` |
| `GET` | `/api/v1/dispositivos/paciente/{id_paciente}` | `listar_dispositivos_paciente` |
| `GET` | `/api/v1/dispositivos/questionarios` | `listar_questionarios` |
| `GET` | `/api/v1/dispositivos/{id_dispositivo}` | `obter_dispositivo` |
| `PATCH` | `/api/v1/dispositivos/{id_dispositivo}` | `atualizar_dispositivo` |
| `PATCH` | `/api/v1/dispositivos/{id_dispositivo}/status` | `altera_status_dispositivo` |
| `GET` | `/api/v1/dispositivos/{id_dispositivo}/historico` | `historico_status_dispositivo` |
| `DELETE` | `/api/v1/dispositivos/{id_dispositivo}` | `arquivar_dispositivo` |
| `POST` | `/api/v1/dispositivos/adaptacoes` | `criar_adaptacao` |
| `GET` | `/api/v1/dispositivos/adaptacoes/paciente/{id_paciente}` | `listar_adaptacoes_paciente` |
| `GET` | `/api/v1/dispositivos/adaptacoes/{id_adaptacao}` | `obter_adaptacao` |
| `PATCH` | `/api/v1/dispositivos/adaptacoes/{id_adaptacao}` | `atualizar_adaptacao` |
| `POST` | `/api/v1/dispositivos/ajustes` | `criar_ajuste` |
| `GET` | `/api/v1/dispositivos/ajustes/dispositivo/{id_dispositivo}` | `listar_ajustes_dispositivo` |
| `POST` | `/api/v1/dispositivos/devolucoes` | `criar_devolucao` |
| `POST` | `/api/v1/dispositivos/acompanhamentos` | `criar_acompanhamento` |
| `GET` | `/api/v1/dispositivos/acompanhamentos/paciente/{id_paciente}` | `listar_acompanhamentos_paciente` |
| `POST` | `/api/v1/dispositivos/questionarios` | `criar_questionario` |
| `POST` | `/api/v1/dispositivos/aplicacoes-questionario` | `criar_aplicacao_questionario` |
| `POST` | `/api/v1/dispositivos/respostas-questionario` | `criar_respostas_questionario` |
| `GET` | `/api/v1/dispositivos/aplicacoes-questionario/paciente/{id_paciente}` | `listar_aplicacoes_questionario_paciente` |
| `GET` | `/api/v1/dispositivos/respostas-questionario/{id_aplicacao}` | `listar_respostas_questionario` |
| `POST` | `/api/v1/dispositivos/revisoes` | `criar_revisao` |
| `GET` | `/api/v1/dispositivos/revisoes/paciente/{id_paciente}` | `listar_revisoes_paciente` |
| `PATCH` | `/api/v1/dispositivos/revisoes/{id_revisao}` | `atualizar_revisao` |

## exames

Fonte: `backend/app/api/v1/exames.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `GET` | `/api/v1/exames/dashboard/stats` | `dashboard_stats` |
| `GET` | `/api/v1/exames/gerencial` | `buscar_gerencial` |
| `POST` | `/api/v1/exames/status-atendimentos` | `status_por_atendimentos` |
| `POST` | `/api/v1/exames/audiometria` | `criar_exame` |
| `PUT` | `/api/v1/exames/audiometria/{id_exame}` | `atualizar_exame` |
| `PATCH` | `/api/v1/exames/audiometria/{id_exame}/alterar` | `alterar_exame_finalizado` |
| `GET` | `/api/v1/exames/por-atendimento/{cd_atendimento}` | `buscar_por_atendimento` |
| `GET` | `/api/v1/exames/{id_exame}` | `buscar_exame` |
| `GET` | `/api/v1/exames/{id_exame}/laudos` | `listar_laudos` |
| `GET` | `/api/v1/exames/{id_exame}/ultimo-laudo` | `download_ultimo_laudo` |
| `POST` | `/api/v1/exames/{id_exame}/finalizar` | `finalizar_exame` |
| `POST` | `/api/v1/exames/{id_exame}/laudo` | `gerar_laudo` |

## home

Fonte: `backend/app/api/v1/home.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `GET` | `/api/v1/home/geral` | `home_geral` |

## imitanciometria

Fonte: `backend/app/api/v1/imitanciometria.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `POST` | `/api/v1/imitanciometrias` | `criar_imitanciometria` |
| `GET` | `/api/v1/imitanciometrias/paciente/{id_paciente}` | `listar_imitanciometrias_paciente` |
| `GET` | `/api/v1/imitanciometrias/{id_imitanciometria}` | `obter_imitanciometria` |
| `PATCH` | `/api/v1/imitanciometrias/{id_imitanciometria}` | `atualizar_imitanciometria` |
| `POST` | `/api/v1/imitanciometrias/{id_imitanciometria}/corrigir` | `corrigir_imitanciometria` |
| `DELETE` | `/api/v1/imitanciometrias/{id_imitanciometria}` | `arquivar_imitanciometria` |

## onboarding

Fonte: `backend/app/api/v1/onboarding.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `POST` | `/api/v1/onboarding/register` | `onboarding_register` |
| `GET` | `/api/v1/onboarding/verify` | `verify_email` |

## pacientes

Fonte: `backend/app/api/v1/pacientes.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `GET` | `/api/v1/pacientes` | `buscar_pacientes` |
| `POST` | `/api/v1/pacientes` | `criar_paciente` |
| `GET` | `/api/v1/pacientes/{id_paciente}` | `buscar_paciente` |
| `PUT` | `/api/v1/pacientes/{id_paciente}` | `atualizar_paciente` |
| `DELETE` | `/api/v1/pacientes/{id_paciente}` | `arquivar_paciente` |
| `GET` | `/api/v1/pacientes/{id_paciente}/timeline` | `buscar_timeline` |
| `GET` | `/api/v1/pacientes/{id_paciente}/comparacao` | `comparar_itens` |
| `GET` | `/api/v1/pacientes/{id_paciente}/historico` | `exportar_historico` |
| `POST` | `/api/v1/pacientes/{id_paciente}/queixas` | `criar_queixa` |
| `GET` | `/api/v1/pacientes/{id_paciente}/queixas` | `listar_queixas` |
| `PUT` | `/api/v1/pacientes/queixas/{id_queixa}` | `atualizar_queixa` |
| `DELETE` | `/api/v1/pacientes/queixas/{id_queixa}` | `arquivar_queixa` |
| `POST` | `/api/v1/pacientes/{id_paciente}/retornos` | `criar_retorno` |
| `GET` | `/api/v1/pacientes/{id_paciente}/retornos` | `listar_retornos` |
| `PUT` | `/api/v1/pacientes/retornos/{id_retorno}` | `atualizar_retorno` |
| `DELETE` | `/api/v1/pacientes/retornos/{id_retorno}` | `arquivar_retorno` |
| `POST` | `/api/v1/pacientes/{id_paciente}/encaminhamentos` | `criar_encaminhamento` |
| `GET` | `/api/v1/pacientes/{id_paciente}/encaminhamentos` | `listar_encaminhamentos` |
| `PUT` | `/api/v1/pacientes/encaminhamentos/{id_encaminhamento}` | `atualizar_encaminhamento` |
| `DELETE` | `/api/v1/pacientes/encaminhamentos/{id_encaminhamento}` | `arquivar_encaminhamento` |
| `GET` | `/api/v1/pacientes/encaminhamentos/{id_encaminhamento}/historico` | `obter_historico_encaminhamento` |
| `POST` | `/api/v1/pacientes/{id_paciente}/planos` | `criar_plano` |
| `GET` | `/api/v1/pacientes/{id_paciente}/planos` | `listar_planos` |
| `PUT` | `/api/v1/pacientes/planos/{id_plano}` | `atualizar_plano` |
| `DELETE` | `/api/v1/pacientes/planos/{id_plano}` | `arquivar_plano` |

## prontuarios

Fonte: `backend/app/api/v1/prontuarios.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `GET` | `/api/v1/prontuarios/gerencial` | `buscar_gerencial` |
| `GET` | `/api/v1/prontuarios/modelo/{ds_tipo}` | `gerar_modelo` |
| `POST` | `/api/v1/prontuarios` | `criar` |
| `GET` | `/api/v1/prontuarios/{id_exame}` | `buscar` |
| `PUT` | `/api/v1/prontuarios/{id_exame}` | `atualizar` |
| `PATCH` | `/api/v1/prontuarios/{id_exame}/alterar` | `alterar_finalizado` |
| `POST` | `/api/v1/prontuarios/{id_exame}/finalizar` | `finalizar` |
| `GET` | `/api/v1/prontuarios/{id_exame}/ultimo-laudo` | `download_ultimo_laudo` |
| `POST` | `/api/v1/prontuarios/{id_exame}/laudo` | `gerar_laudo` |

## system

Fonte: `backend/app/api/v1/system.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `GET` | `/api/v1/system/features` | `get_features` |

## tenants

Fonte: `backend/app/api/v1/tenants.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `GET` | `/api/v1/tenants/branding` | `get_branding` |
| `GET` | `/api/v1/tenants` | `list_tenants` |
| `POST` | `/api/v1/tenants` | `create_tenant` |
| `PATCH` | `/api/v1/tenants/{id_tenant}` | `update_tenant` |

## triagem

Fonte: `backend/app/api/v1/triagem.py`.

| Método | Caminho | Operação no código |
| --- | --- | --- |
| `POST` | `/api/v1/triagens` | `criar_triagem` |
| `GET` | `/api/v1/triagens/paciente/{id_paciente}` | `listar_triagens_paciente` |
| `GET` | `/api/v1/triagens/{id_triagem}` | `obter_triagem` |
| `PATCH` | `/api/v1/triagens/{id_triagem}` | `atualizar_triagem` |
| `POST` | `/api/v1/triagens/{id_triagem}/corrigir` | `corrigir_triagem` |
| `DELETE` | `/api/v1/triagens/{id_triagem}` | `arquivar_triagem` |

