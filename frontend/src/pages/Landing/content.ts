export const content = {
  brand: {
    name: 'Audiogram',
    tagline: 'Audiometria digital',
  },

  nav: {
    links: [
      { label: 'Funcionalidades', href: '#funcionalidades' },
      { label: 'Open Source', href: '#codigo-aberto' },
      { label: 'Como Funciona', href: '#como-funciona' },
      { label: 'Preços', href: '/pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
    cta: 'Criar Conta Grátis',
  },

  links: {
    // Repositório do código (troque a URL aqui).
    repo: 'https://github.com/rhenanteix/audiogram',
    // Instagram / contato (troque a URL aqui).
    instagram: 'https://www.instagram.com/',
    // E-mail do projeto (fácil de copiar no rodapé).
    email: 'audiometria@ribeiraconnect.com.br',
  },

  hero: {
    badge: 'Open Source (AGPLv3) • Nuvem & Self-Hosted',
    headline: 'Laudos audiométricos precisos, prontos em segundos.',
    subtitle:
      'A plataforma completa para fonoaudiólogos e clínicas ocupacionais. Rode na nossa nuvem com a sua marca ou instale gratuitamente no seu servidor.',
    primaryCta: 'Começar Teste Grátis',
    primaryHref: '/register',
    secondaryCta: 'Código Aberto',
    secondaryHref: 'https://github.com/rhenanteix/audiogram',
  },

  trust: {
    title: 'Clínicas e parceiros',
    // Placeholders — substituir por logos reais quando houver.
    logos: ['Clínica A', 'Clínica B', 'Clínica C', 'Clínica D', 'Clínica E'],
    disclaimer: 'Logos e nomes exibidos como placeholder.',
  },

  useCases: {
    title: 'Três formas de usar',
    subtitle: 'Escolha como consumir a audiometria — do navegador à integração profunda.',
    cards: [
      {
        icon: 'saas',
        title: 'SaaS',
        description: 'Clínicas e profissionais usam direto pelo navegador, sem instalar nada.',
        benefit: 'Comece em minutos, de qualquer lugar.',
      },
      {
        icon: 'api',
        title: 'API',
        description: 'Desenvolvedores e empresas integram a audiometria aos seus próprios sistemas.',
        benefit: 'Audiometria sob demanda, no seu produto.',
      },
      {
        icon: 'integration',
        title: 'Integração clínica',
        description: 'Funciona junto com equipamentos e softwares de audiometria já usados na clínica.',
        benefit: 'Aproveite o que você já tem.',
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
      { icon: 'users', title: 'Multiclínicas', description: 'Gerencie várias unidades em um só painel.', badge: 'Nuvem / Enterprise' },
      { icon: 'api', title: 'Webhooks e API', description: 'Integre eventos e exames aos seus sistemas.', badge: 'Enterprise' },
      { icon: 'eye', title: 'Remoção de marca', description: 'Use sua própria identidade visual nos laudos.', badge: 'Nuvem / Enterprise' },
    ],
  },

  openSource: {
    id: 'codigo-aberto',
    badge: 'Open-Core · Transparência total',
    title: 'Código aberto, construído em público.',
    text: 'Na área da saúde, ninguém deve ficar refém de sistemas fechados. O núcleo do Audiogram é Open Source (AGPLv3): audite, estude e rode no seu servidor. Para financiar a evolução, oferecemos a Nuvem Gerenciada e a Licença Enterprise.',
    cards: [
      {
        icon: 'code',
        title: 'Autonomia — Self-Hosted',
        text: 'Para clínicas com equipe de TI. Código auditável no GitHub (AGPLv3), sem limite de exames, 1 clínica por instalação e assinatura discreta no rodapé.',
      },
      {
        icon: 'shield',
        title: 'Tranquilidade — Nuvem Gerenciada',
        text: 'Para quem quer foco no paciente. Servidores seguros, backups automáticos, sua logo e cores sem marca do sistema e suporte prioritário.',
      },
    ],
    primaryCta: 'Ver código no GitHub',
  },

  pricing: {
    id: 'planos',
    badge: '100% Open Source (AGPLv3) • Livre para sempre',
    title: 'Gratuito para sempre. Feito para qualquer clínica usar sem limites.',
    subtitle:
      'Baixe o código aberto e rode no seu próprio servidor com tudo o que você precisa para realizar exames e emitir laudos. Pague apenas se quiser a praticidade da nossa nuvem ou personalizações exclusivas.',
    plans: [
      {
        key: 'community',
        name: 'Open Source',
        tag: 'Community Edition',
        badge: 'Código Aberto • Uso Livre',
        price: 'R$ 0 — Grátis para sempre',
        description:
          'Tudo o que você precisa para rodar a audiometria da sua clínica no seu servidor, sem mensalidades e sem limites.',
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
        highlight: true,
      },
      {
        key: 'clinic',
        name: 'Clínica Pro',
        tag: 'Nuvem Gerenciada & Personalização',
        badge: 'Praticidade + Sua Marca',
        price: 'A partir de R$ 59/mês',
        description:
          'Para quem não quer cuidar de servidores e deseja personalizar o sistema com a identidade visual da clínica.',
        cta: 'Testar na Nuvem (14 dias grátis)',
        ctaHref: '/register',
        ctaStyle: 'gradient',
        includesLabel: 'Tudo do Open Source, mais:',
        items: [
          'Zero infraestrutura: nós cuidamos da hospedagem, SSL e backups diários',
          'Personalização visual: sua logo, cores e remoção da assinatura padrão do rodapé',
          'Envio rápido de laudos por WhatsApp e E-mail',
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
        description:
          'Para redes de saúde ocupacional (SST) e empresas que precisam gerenciar múltiplas unidades ou integrar via API.',
        cta: 'Falar com Especialista',
        ctaHref: 'mailto:audiometria@ribeiraconnect.com.br',
        ctaStyle: 'ghost',
        includesLabel: 'Tudo do Clínica Pro, mais:',
        items: [
          'Multi-tenancy ilimitado: várias clínicas e unidades no mesmo painel',
          '100% White Label: domínio próprio (https://suaclinica.com.br)',
          'API e Webhooks para integração com prontuários eletrônicos (PEP)',
          'Logs completos de auditoria médica (LGPD) e SLA dedicado',
        ],
      },
    ],
    guarantee: {
      icon: 'shield',
      title: 'Sem bloqueios artificiais. Sem venda casada.',
      text: 'Acreditamos que ferramentas essenciais de saúde devem ser acessíveis. Na versão Open Source você não encontra limites escondidos de pacientes, exames ou profissionais. Nossa receita vem exclusivamente de clínicas que preferem terceirizar a infraestrutura na nuvem ou precisam de personalizações avançadas.',
    },
    upcoming: {
      badge: 'Em breve',
      title: 'Mais produtos para Medicina do Trabalho e Segurança do Trabalho',
      text: 'O Audiogram é o primeiro de uma família de ferramentas open source para saúde ocupacional. Em breve, novos módulos e produtos para Medicina do Trabalho (SST) e Segurança do Trabalho, com a mesma filosofia: código aberto, sem limites e sem taxa por profissional.',
    },
    note: 'Sem fidelidade e sem surpresas: comece grátis e evolua quando precisar.',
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
        question: 'Posso começar rodando por conta própria e migrar para a nuvem depois?',
        answer:
          'Sim. A estrutura de dados é compatível, então você pode começar no seu servidor e migrar para a Nuvem Gerenciada a qualquer momento, sem perder exames ou pacientes.',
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
      { label: 'Código aberto', href: '#codigo-aberto' },
      { label: 'Preços', href: '/pricing' },
      { label: 'FAQ', href: '#faq' },
    ],
    contactLabel: 'Contato',
    contactEmail: 'audiometria@ribeiraconnect.com.br',
    copyLabel: 'Copiar e-mail',
    copiedLabel: 'Copiado!',
    // Login desativado por enquanto.
    // login: { label: 'Entrar na plataforma', href: '/login' },
    privacy: 'Política de Privacidade',
    copyright: '© {ano} Audiogram. Todos os direitos reservados.',
  },
} as const