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
    badge: 'Escolha seu formato',
    title: 'Escolha seu formato',
    subtitle:
      'Três formas de usar o Audiogram — da autonomia total do código aberto à praticidade da nuvem gerenciada.',
    columns: [
      { key: 'community', name: 'Community', tag: 'Self-Hosted', badge: 'Open Source' },
      { key: 'clinic', name: 'Plano Clínica', tag: 'SaaS na Nuvem', badge: 'Nuvem' },
      { key: 'enterprise', name: 'Enterprise', tag: 'White Label', badge: 'Enterprise' },
    ],
    rows: [
      {
        label: 'Investimento',
        values: {
          community: 'Sem custo de licença (você paga apenas seu servidor)',
          clinic: 'Assinatura mensal (sem custo de setup)',
          enterprise: 'Sob consulta (licença anual)',
        },
      },
      {
        label: 'Ideal para',
        values: {
          community: 'Clínicas com equipe de TI própria',
          clinic: 'Fonoaudiólogos e clínicas que querem agilidade',
          enterprise: 'Redes de clínicas e healthtechs',
        },
      },
      {
        label: 'Motor de Exames e PDF',
        values: {
          community: 'Completo (Tonal, Vocal, Mascaramento)',
          clinic: 'Completo (Tonal, Vocal, Mascaramento)',
          enterprise: 'Completo (Tonal, Vocal, Mascaramento)',
        },
      },
      {
        label: 'Infraestrutura e Backups',
        values: {
          community: 'Por sua conta (Docker / SQLite)',
          clinic: 'Incluso (servidores seguros + backup diário)',
          enterprise: 'Nuvem dedicada ou servidor próprio',
        },
      },
      {
        label: 'Quantidade de Clínicas',
        values: {
          community: 'Limitado a 1 clínica (single-tenant)',
          clinic: '1 clínica (ou pacotes adicionais)',
          enterprise: 'Ilimitado (multi-tenant completo)',
        },
      },
      {
        label: 'Identidade Visual (Marca)',
        values: {
          community: 'Exibe "Gerado por Audiogram" no rodapé',
          clinic: 'Sua logo e cores (sem marca do sistema)',
          enterprise: '100% white label + domínio próprio',
        },
      },
      {
        label: 'Integrações e Extras',
        values: {
          community: 'Exportação manual em PDF',
          clinic: 'Envio rápido e suporte prioritário',
          enterprise: 'API, webhooks, logs de auditoria médica e SLA',
        },
      },
    ],
    ctas: {
      community: { label: 'Ver no GitHub', href: 'https://github.com/rhenanteix/audiogram' },
      clinic: { label: 'Começar na Nuvem', href: 'mailto:audiometria@ribeiraconnect.com.br' },
      enterprise: { label: 'Falar com a equipe', href: 'mailto:audiometria@ribeiraconnect.com.br' },
    },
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