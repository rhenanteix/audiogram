# Roadmap de Produto — Fonoaudiologia

> **Status:** proposta inicial para validação com fonoaudiólogos e clínicas usuárias. As fases são ordenadas por prioridade, não por datas fixas. O roadmap cobre apenas produtos e fluxos de Fonoaudiologia; Medicina do Trabalho/SST fica fora deste escopo.

## Direção do produto

Evoluir o Audiogram de uma ferramenta de registro e emissão de laudos audiométricos para uma plataforma clínica de audiologia que apoie o percurso do paciente: avaliação, acompanhamento, reabilitação auditiva e comunicação com a clínica.

**Princípios**

- Manter o fluxo principal de audiometria simples, rápido e confiável.
- Ampliar por etapas, validando cada módulo com profissionais antes de expandir.
- Tratar o software como apoio ao trabalho clínico: resultados e recomendações devem ser revisados e aprovados pelo profissional responsável.
- Proteger dados de saúde, aplicar isolamento por clínica e registrar ações relevantes.
- Preferir integrações e padrões documentados; não presumir que o software substitui equipamentos ou julgamento clínico.

## Prioridades

### Fase 0 — Fundamentos e descoberta

**Objetivo:** confirmar as necessidades prioritárias sem ampliar o escopo às cegas.

- Entrevistar fonoaudiólogos de clínicas com perfis diferentes (avaliação, reabilitação e atendimento infantil/adulto).
- Mapear o percurso atual do paciente e identificar retrabalho entre exame, laudo, retorno e adaptação.
- Revisar o fluxo atual de audiometria tonal e vocal com profissionais usuários.
- Definir requisitos de privacidade, consentimento, retenção, acesso e auditoria para dados clínicos.
- Definir uma linha de base de uso e qualidade dos fluxos existentes.

**Saída:** problemas priorizados, fluxos validados, critérios clínicos e métricas antes de iniciar novos módulos.

### Fase 1 — Prontuário longitudinal audiológico

**Objetivo:** dar contexto clínico aos exames sem transformar o produto em um prontuário genérico.

- Cadastro e busca de pacientes com os dados mínimos necessários.
- Linha do tempo de exames, laudos, queixas e retornos relevantes para audiologia.
- Comparação visual entre exames do mesmo paciente, com datas e condições claramente identificadas.
- Histórico de encaminhamentos e plano de acompanhamento, registrado pelo profissional.
- Exportação/visualização do histórico com controle de acesso e trilha de auditoria.

**Critério de saída:** profissionais conseguem localizar o histórico e comparar avaliações sem duplicar registros ou confundir pacientes/exames.

### Fase 2 — Triagem e avaliação auditiva ampliada

**Objetivo:** complementar a audiometria e apoiar fluxos de avaliação, mantendo clara a diferença entre triagem e diagnóstico.

- Fluxo de triagem auditiva com registro do contexto e do resultado.
- Imitanciometria como módulo complementar, após validar os campos, equipamentos e laudos com profissionais.
- Registro estruturado de procedimentos e achados, com revisão profissional antes da finalização.
- Indicação de necessidade de avaliação complementar ou encaminhamento como decisão do profissional — sem diagnóstico automático.
- Relatórios e acompanhamento dos casos encaminhados.

**Critério de saída:** o módulo é utilizável no atendimento real, os resultados são rastreáveis e os limites entre triagem e avaliação diagnóstica estão explícitos.

### Fase 3 — Reabilitação auditiva e acompanhamento de aparelhos

**Objetivo:** apoiar a continuidade do cuidado após a avaliação.

- Registro de dispositivos auditivos, adaptações, ajustes e retornos.
- Histórico de experiência, dificuldades e benefício relatado pelo paciente.
- Questionários de acompanhamento selecionados e validados por fonoaudiólogos.
- Agenda de revisões e registro de condutas do profissional.
- Comparação da evolução ao longo do tempo, sem gerar recomendação clínica automática.

**Critério de saída:** a clínica consegue acompanhar o ciclo de adaptação e retorno em um só lugar e recuperar o histórico de decisões.

### Fase 4 — Portal e comunicação com o paciente

**Objetivo:** reduzir faltas e facilitar o acesso seguro às informações do paciente.

- Confirmação de consulta e lembretes configuráveis.
- Formulários pré-atendimento e atualização de dados, com consentimento apropriado.
- Acesso autenticado a documentos que a clínica decidir disponibilizar.
- Orientações e solicitações de retorno definidas pela equipe clínica.
- Preferências de comunicação e registro de consentimento.

**Critério de saída:** pacientes conseguem concluir tarefas frequentes com facilidade, sem exposição indevida de dados de saúde.

### Fase 5 — Integrações e atendimento remoto assistido

**Objetivo:** ampliar o alcance dos serviços sem comprometer a qualidade da avaliação.

- Avaliar integrações com fabricantes e equipamentos, começando por exportação/importação segura e documentada.
- Definir compatibilidade, calibração, condições de uso e rastreabilidade dos equipamentos antes de automatizar captura de resultados.
- Explorar teleatendimento/teleaudiologia assistida somente para fluxos apropriados, com participação e responsabilidade profissional claramente definidas.
- Testar acessibilidade, qualidade técnica e experiência do paciente antes de disponibilizar amplamente.

**Critério de saída:** integrações e fluxos remotos passam por validação clínica, técnica e de privacidade em cenários reais controlados.

## O que fica fora deste roadmap

- ASO, PCMSO, gestão de empresas/trabalhadores e demais funções de Medicina do Trabalho/SST.
- Psicologia, psicopedagogia e módulos clínicos sem relação direta com Fonoaudiologia.
- Diagnóstico, prescrição ou decisão clínica automatizados.
- Integrações com equipamentos sem documentação, validação e definição de responsabilidade.

## Métricas para orientar decisões

- Tempo para concluir e finalizar um exame, e taxa de exames concluídos sem correção posterior.
- Uso recorrente por clínica e profissionais, e abandono de cada fluxo.
- Tempo para localizar histórico e preparar um retorno.
- Percentual de pacientes que concluem o acompanhamento/adaptação previsto pela clínica.
- Satisfação de profissionais e pacientes, coletada sem incluir conteúdo clínico identificável em analytics.
- Incidentes de acesso, erros de associação de paciente e falhas de auditoria: meta zero.

As métricas devem ser agregadas por tenant e não devem enviar dados pessoais ou conteúdo clínico identificável para ferramentas de analytics.

## Próximo passo recomendado

Executar a Fase 0 e validar a Fase 1 com algumas clínicas parceiras. Só então fechar o escopo detalhado e a estimativa de entrega da triagem/imitanciometria. A expansão deve preservar a qualidade do produto atual e não misturar este roadmap com a frente de SST.
