export const content = {
  brand: {
    name: 'Audiogram',
    tagline: 'Audiometria digital',
  },

  nav: {
    menus: [
      {
        key: 'solucoes',
        label: 'Soluções',
        columns: [
          {
            heading: 'Use cases',
            items: [
              { icon: 'ear', title: 'Audiometria clínica', description: 'Exames de rotina e acompanhamento auditivo.' },
              { icon: 'chart', title: 'Laudos em escala', description: 'Do primeiro laudo ao volume da sua clínica.' },
              { icon: 'users', title: 'Clínicas com várias unidades', description: 'Uma conta, todas as unidades no mesmo lugar.' },
            ],
          },
          {
            heading: 'Indústrias',
            items: [
              { icon: 'building', title: 'Clínicas de fonoaudiologia', description: 'Laudos rápidos, com a sua marca.' },
              { icon: 'shield', title: 'Clínicas de audiologia', description: 'Histórico completo de cada paciente.' },
              { icon: 'network', title: 'Redes de clínicas', description: 'Padronize o laudo em todas as unidades.' },
            ],
          },
        ],
      },
      {
        key: 'plataforma',
        label: 'Plataforma',
        columns: [
          {
            heading: 'Lançar e unificar',
            items: [
              { icon: 'chart', title: 'Lançar limiares', description: 'Via aérea e óssea, OD e OE, em segundos.' },
              { icon: 'users', title: 'Pacientes unificados', description: 'Um registro por paciente, com todo o histórico.' },
            ],
          },
          {
            heading: 'Analisar e laudar',
            items: [
              { icon: 'ear', title: 'Audiograma automático', description: 'A plotagem acontece enquanto você lança.' },
              { icon: 'report', title: 'Laudo PDF com sua marca', description: 'Pronto para imprimir ou enviar.' },
            ],
          },
          {
            heading: 'Agir e gerenciar',
            items: [
              { icon: 'bell', title: 'Alertas e acompanhamento', description: 'Saiba o que precisa de atenção.' },
              { icon: 'plug', title: 'Integrações', description: 'API e webhooks para os seus sistemas.' },
            ],
          },
        ],
      },
      {
        key: 'open-source',
        label: 'Open Source',
        columns: [
          {
            heading: 'A vantagem open source',
            items: [
              { icon: 'code', title: 'Por que open source', description: 'Leia o código que cuida dos seus dados.' },
              { icon: 'server', title: 'Self-host em qualquer lugar', description: 'No seu servidor, na sua nuvem, no seu banco.' },
            ],
          },
          {
            heading: 'Construa em cima',
            items: [
              { icon: 'plug', title: 'API e Webhooks', description: 'Uma API estável para integrar tudo.' },
              { icon: 'database', title: 'Seus dados, seu banco', description: 'Exporte quando quiser. Sem refém.' },
            ],
          },
        ],
      },
    ],
    links: [
      { label: 'Preços', href: '/pricing' },
      { label: 'Documentação', href: '/docs/' },
      { label: 'FAQ', href: '#faq' },
    ],
  },

  links: {
    repo: 'https://github.com/rhenanteix/audiogram',
    instagram: 'https://www.instagram.com/',
    email: 'audiometria@ribeiraconnect.com.br',
  },

  hero: {
    badge: 'Open Source (AGPLv3) • Audiometria digital',
    headline: 'Seus laudos. Seus pacientes. Seu servidor.',
    subtitle:
      'Laudos audiométricos precisos, prontos em segundos. Código aberto: rode no seu servidor ou hospede conosco — sempre com a marca da sua clínica.',
    primaryCta: 'Testar grátis',
    secondaryCta: 'Ver no GitHub',
    secondaryHref: 'https://github.com/rhenanteix/audiogram',
    rentVsOwn: {
      rentTitle: 'Alugar',
      rentItems: ['Mensalidade por usuário', 'Seus dados no servidor do fornecedor', 'Migrar custa caro'],
      ownTitle: 'Ter — Audiogram',
      ownItems: ['Você escolhe como rodar', 'Seus dados no seu banco', 'Exporte quando quiser'],
    },
  },

  whyNow: {
    badge: 'Por que agora',
    title: 'O laudo deixou de ser papel. Virou dado.',
    subtitle:
      'Cada limiar lançado é histórico do paciente. Num sistema fechado, esse histórico fica preso ao fornecedor. No Audiogram, ele fica com você.',
    pillars: [
      {
        icon: 'chart',
        title: 'Custo',
        text: 'O núcleo é open source e gratuito para sempre. Você paga só pela praticidade da hospedagem — nunca por exame, paciente ou usuário no self-host.',
        stat: 'R$ 0',
        statLabel: 'para rodar no seu servidor',
      },
      {
        icon: 'history',
        title: 'Clareza',
        text: 'Histórico completo de cada paciente: limiares, audiogramas e laudos no mesmo lugar, sem retrabalho manual.',
        stat: '3 passos',
        statLabel: 'do zero ao primeiro laudo',
      },
      {
        icon: 'shield',
        title: 'Controle',
        text: 'Seus dados de saúde no seu servidor ou na nossa nuvem, com controle de acesso, auditoria e LGPD.',
        stat: '100%',
        statLabel: 'código aberto e auditável',
      },
    ],
  },

  howItWorks: {
    title: 'Como funciona',
    subtitle: 'Do zero ao primeiro laudo em três passos simples.',
    steps: [
      { number: '01', title: 'Crie sua clínica em 30s', description: 'Onboarding automático: nome da clínica, seu nome, e-mail e senha. Pronto, sem configuração técnica.' },
      { number: '02', title: 'Lance os limiares (Via Aérea/Óssea)', description: 'Registre os limiares por frequência e veja a plotagem do audiograma acontecer automaticamente.' },
      { number: '03', title: 'Exporte o laudo PDF com sua marca', description: 'Gere o laudo pronto para imprimir ou enviar, com a identidade visual da sua clínica.' },
    ],
  },

  features: {
    title: 'Funcionalidades',
    subtitle: 'Tudo o que a rotina de audiometria precisa, em um só lugar.',
    items: [
      { icon: 'chart', title: 'Audiograma automático', description: 'Plotagem dos limiares por frequência, sem retrabalho manual.' },
      { icon: 'report', title: 'Laudos e relatórios', description: 'Geração de documentos prontos para compartilhar com o paciente.' },
      { icon: 'history', title: 'Histórico do paciente', description: 'Acompanhe a evolução de cada paciente ao longo do tempo.' },
      { icon: 'shield', title: 'Segurança dos dados', description: 'Controle de acesso e cuidado com dados sensíveis de saúde.' },
      { icon: 'users', title: 'Multiusuário', description: 'Equipe trabalhando de forma colaborativa e organizada.' },
      { icon: 'plug', title: 'Compatibilidade', description: 'Integração com equipamentos e softwares de audiometria do mercado.' },
      { icon: 'users', title: 'Multiclínicas', description: 'Gerencie várias unidades em um só painel.', badge: 'Enterprise' },
      { icon: 'api', title: 'Webhooks e API', description: 'Integre eventos e exames aos seus sistemas.', badge: 'Enterprise' },
      { icon: 'eye', title: 'Remoção de marca', description: 'Use sua própria identidade visual nos laudos.', badge: 'Hospedado / Enterprise' },
    ],
  },

  openSource: {
    id: 'codigo-aberto',
    badge: 'Open-Core · Transparência total',
    title: 'Código aberto, construído em público.',
    text: 'Na área da saúde, ninguém deve ficar refém de sistemas fechados. O núcleo do Audiogram é Open Source (AGPLv3): audite, estude e rode no seu servidor. Para financiar a evolução, oferecemos a hospedagem gerenciada e a Licença Enterprise.',
    cards: [
      {
        icon: 'code',
        title: 'Autonomia — Self-Hosted',
        text: 'Para clínicas com equipe de TI. Código auditável no GitHub (AGPLv3), exames, pacientes e usuários ilimitados, 1 clínica por instalação e assinatura discreta no rodapé.',
      },
      {
        icon: 'shield',
        title: 'Tranquilidade — Hospedado conosco',
        text: 'Para quem quer foco no paciente. Servidores seguros, backups automáticos, sua logo e cores sem marca do sistema e suporte prioritário.',
      },
    ],
    primaryCta: 'Ver no GitHub',
  },

  pricing: {
    id: 'planos',
    badge: 'Preços',
    title: 'Pague pela praticidade, não por exame.',
    subtitle:
      'Baixe o código aberto e rode no seu próprio servidor. Pague apenas se quiser a praticidade da nossa nuvem ou personalizações exclusivas.',
    plans: [
      {
        key: 'community',
        name: 'Self-hosted',
        tag: 'Open Source',
        badge: 'Código Aberto • Uso Livre',
        price: 'R$ 0',
        priceNote: 'Grátis para sempre',
        description:
          'Tudo o que você precisa para rodar a audiometria da sua clínica no seu servidor, sem mensalidades.',
        cta: 'Baixar no GitHub (Grátis)',
        ctaHref: 'https://github.com/rhenanteix/audiogram',
        ctaStyle: 'blue',
        includesLabel: 'Tudo incluído para sempre:',
        items: [
          'Exames e laudos PDF ilimitados',
          'Fonoaudiólogos e usuários ilimitados',
          'Pacientes ilimitados',
          'Audiometria tonal, vocal, logoaudiometria e mascaramento',
          'Plotagem automática do audiograma e geração de PDF',
          'Controle de perfis de acesso (Admin, Operador, Consulta)',
          'Código auditável e comunidade no GitHub (AGPLv3)',
        ],
      },
      {
        key: 'hosted',
        name: 'Hospedado conosco',
        tag: 'Nuvem Gerenciada',
        badge: 'Disponível hoje',
        price: 'R$ 69,90/mês',
        priceNote: 'por clínica',
        description:
          'Para quem não quer cuidar de servidores e deseja personalizar o sistema com a identidade visual da clínica.',
        cta: 'Testar grátis',
        ctaStyle: 'dark',
        includesLabel: 'Tudo do Open Source, mais:',
        items: [
          'Zero infraestrutura: nós cuidamos da hospedagem, SSL e backups diários',
          'Personalização visual: sua logo, cores e remoção da assinatura padrão do rodapé',
          'Envio de laudos por WhatsApp e e-mail',
          'Sugestão automática de conclusão diagnóstica (IA)',
          'Suporte técnico prioritário com nossa equipe',
        ],
        featured: true,
      },
      {
        key: 'enterprise',
        name: 'Enterprise / White Label',
        tag: 'Redes & Integrações',
        badge: 'Redes & Integrações',
        price: 'Sob consulta',
        priceNote: 'Anual, conforme o programa',
        description:
          'Para redes de clínicas que precisam gerenciar múltiplas unidades ou integrar via API.',
        cta: 'Falar com nosso time',
        ctaStyle: 'ghost',
        includesLabel: 'Tudo do Hospedado, mais:',
        items: [
          'Várias clínicas e unidades no mesmo painel',
          '100% White Label: domínio próprio',
          'API e Webhooks para integração com prontuários eletrônicos (PEP)',
          'Logs de auditoria (LGPD) e SLA dedicado',
        ],
      },
    ],
    guarantee: {
      icon: 'shield',
      title: 'Sem bloqueios artificiais. Sem venda casada.',
      text: 'Acreditamos que ferramentas essenciais de saúde devem ser acessíveis. Na versão Open Source, exames, pacientes e profissionais são ilimitados. Nossa receita vem de clínicas que preferem terceirizar a infraestrutura na nuvem ou precisam de personalizações avançadas.',
    },
    note: 'Sem fidelidade e sem surpresas: comece grátis e evolua quando precisar.',
  },

  finalCta: {
    title: 'Veja rodando na sua clínica.',
    subtitle: 'Traga suas dúvidas sobre implantação, preço e migração.',
    primaryCta: 'Testar grátis',
    secondaryCta: 'Falar com nosso time',
  },

  faq: {
    title: 'Perguntas frequentes',
    items: [
      {
        question: 'Se o código é aberto, por que existe uma versão paga?',
        answer:
          'O núcleo aberto garante transparência e uso individual sem custo de licença. A versão paga financia o desenvolvimento contínuo, os servidores, os backups automáticos e o suporte técnico — para quem prefere praticidade a operar por conta própria.',
      },
      {
        question: 'Quais são as limitações da versão aberta (Community)?',
        answer:
          'Sem limite de exames ou pacientes. A versão Community é limitada a 1 clínica por instalação, exibe a assinatura discreta "Gerado por Audiogram" no rodapé do PDF e não inclui webhooks, backups automáticos ou suporte técnico.',
      },
      {
        question: 'Onde ficam os meus dados?',
        answer:
          'Você escolhe: no seu servidor (self-hosted, no seu banco) ou na nossa nuvem gerenciada. Em nenhum dos dois casos seus dados são usados para treinar modelos, e você pode exportá-los quando quiser.',
      },
      {
        question: 'Posso começar rodando por conta própria e migrar para a nuvem depois?',
        answer:
          'Sim. A estrutura de dados é compatível, então você pode começar no seu servidor e migrar para a hospedagem gerenciada a qualquer momento, sem perder exames ou pacientes.',
      },
      {
        question: 'O que acontece se eu cancelar a hospedagem?',
        answer:
          'Seus exames e pacientes continuam seus: você exporta os dados e pode passar a rodar a versão Open Source no seu próprio servidor, sem perder o histórico.',
      },
      {
        question: 'Posso usar o código aberto para criar meu próprio sistema e revender?',
        answer:
          'Pela licença AGPLv3, modificações distribuídas ou oferecidas na rede exigem abertura do código-fonte. Para uso comercial fechado ou revenda White Label, existe a Licença Enterprise.',
      },
    ],
  },

  footer: {
    tagline: 'Audiometria digital para clínicas, profissionais e desenvolvedores.',
    links: [
      { label: 'Funcionalidades', href: '#funcionalidades' },
      { label: 'Como funciona', href: '#como-funciona' },
      { label: 'Código aberto', href: '#codigo-aberto' },
      { label: 'Preços', href: '/pricing' },
      { label: 'Documentação', href: '/docs/' },
      { label: 'FAQ', href: '#faq' },
    ],
    contactLabel: 'Contato',
    contactEmail: 'audiometria@ribeiraconnect.com.br',
    copyLabel: 'Copiar e-mail',
    copiedLabel: 'Copiado!',
    privacy: 'Política de Privacidade',
    copyright: '© {ano} Audiogram. Todos os direitos reservados.',
  },
} as const

export type ContactMode = 'trial' | 'talk'
