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
    badge: 'Open Source (AGPLv3) • Sem taxa por usuário',
    title: 'Tudo começa open source. Você decide pelo que vale a pena pagar.',
    subtitle:
      'A edição Community é gratuita para sempre no seu servidor. Contrate apenas quando precisar de nuvem gerenciada, personalização com a sua marca ou recursos avançados.',
    plans: [
      {
        key: 'community',
        name: 'Community Edition',
        tag: 'Self-Hosted',
        badge: 'Licença AGPLv3',
        price: 'Grátis para sempre',
        description:
          'Rode no seu próprio servidor, no seu banco de dados, com total autonomia.',
        cta: 'Ver no GitHub',
        ctaHref: 'https://github.com/rhenanteix/audiogram',
        includesLabel: 'O que inclui:',
        items: [
          'Exames e laudos PDF ilimitados',
          'Fonoaudiólogos e usuários ilimitados',
          'Audiometria tonal, vocal e mascaramento',
          'Suporte da comunidade no GitHub',
        ],
        footnote:
          '1 clínica por instalação (com assinatura discreta "Gerado por Audiogram" no rodapé)',
        featured: false,
      },
      {
        key: 'clinic',
        name: 'Clínica Pro',
        tag: 'Nuvem ou Licença',
        badge: 'Mais Escolhido',
        price: 'A partir de R$ 59/mês',
        priceAnnual: 'A partir de R$ 49/mês',
        description:
          'Tudo pronto na nossa nuvem segura ou destravado no seu servidor, com a sua identidade visual.',
        cta: 'Começar 14 Dias Grátis',
        ctaHref: '/register',
        includesLabel: 'Tudo da Community, mais:',
        items: [
          'Personalização completa: sua logo e cores no laudo (sem marca do sistema)',
          'Nuvem gerenciada: hospedagem rápida, SSL e backups diários automáticos',
          'Envio rápido de laudos por WhatsApp e E-mail',
          'Sugestão automática de conclusão diagnóstica (IA)',
          'Suporte humano prioritário',
        ],
        featured: true,
      },
      {
        key: 'enterprise',
        name: 'Enterprise / White Label',
        tag: 'Multi-clínicas & Healthtechs',
        badge: 'Enterprise',
        price: 'Sob consulta',
        description:
          'Para redes de clínicas, saúde ocupacional (SST) e empresas que integram o Audiogram ao próprio ecossistema.',
        cta: 'Solicitar Licença Trial',
        ctaHref: 'mailto:audiometria@ribeiraconnect.com.br',
        includesLabel: 'Tudo do Clínica Pro, mais:',
        items: [
          'Multi-tenancy ilimitado: gerencie várias clínicas ou unidades',
          '100% White Label: domínio próprio e remoção total de referências',
          'Integração via API e Webhooks com prontuários (PEP)',
          'Logs completos de auditoria médica (compliance LGPD)',
          'Implantação assistida e SLA dedicado',
        ],
        featured: false,
      },
    ],
    pillars: [
      {
        icon: 'users',
        title: 'Zero taxa por profissional',
        text: 'Sua equipe cresceu? Adicione quantos fonoaudiólogos e recepcionistas precisar sem pagar a mais por assento.',
      },
      {
        icon: 'plug',
        title: 'Sem venda casada',
        text: 'Não cobramos por módulos de agenda, financeiro ou terapias que você não usa. Foco total em laudos audiométricos.',
      },
      {
        icon: 'shield',
        title: 'Sem aprisionamento (No Lock-in)',
        text: 'Comece grátis no código aberto e ative uma chave de licença quando precisar escalar — sem precisar migrar seus dados.',
      },
    ],
    note: 'Sem fidelidade e sem surpresas: comece no formato que faz sentido hoje e migre quando precisar.',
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
      { label: 'Produto', href: '#produto' },
      { label: 'Código aberto', href: '#codigo-aberto' },
      { label: 'Como funciona', href: '#planos' },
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