---
title: Primeiros passos
---

# Primeiros passos

O acesso à aplicação depende de uma clínica (tenant) e de um usuário ativo. Para instalar seu próprio ambiente, siga [Instalação rápida](../self-hosting/instalacao-rapida.md).

## Acessar a plataforma

1. Abra `/login` no domínio da sua instalação.
2. Informe as credenciais fornecidas pelo administrador e o contexto da clínica quando solicitado.
3. Se houver uma exigência de alteração de senha, conclua essa etapa antes de continuar.
4. Confira a identificação da clínica antes de registrar dados.

O onboarding está implementado no backend; sua disponibilidade depende da licença e da configuração da instalação. Não presuma que qualquer visitante pode criar uma nova clínica no modo Community.

## Primeiro atendimento

1. Localize ou cadastre o paciente para evitar registros duplicados.
2. Confira os dados de identificação.
3. Abra o fluxo de audiometria e preencha os dados do exame.
4. Salve e revise as informações antes de finalizar.
5. Gere o laudo PDF e confira identificação, resultados e informações profissionais.

Veja [Audiometria e laudos](audiometria.md) e [Pacientes e histórico](pacientes.md).

## Quando uma ação não aparece

A interface e a API usam permissões e recursos habilitados na instalação. O perfil `CONSULTA` é destinado à leitura. Consulte o administrador para verificar acesso; atualizar a página não concede novas permissões.

## Encerrar a sessão

Use a saída da aplicação ao terminar o atendimento, especialmente em computadores compartilhados. O frontend mantém o token de acesso em `sessionStorage`; a validade é determinada pelo backend.
