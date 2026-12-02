export const content = {
  brand: {
    name: 'Audiogram',
    tagline: 'Audiometria digital',
  },

  nav: {
    links: [
      { label: 'Produto', href: '#produto' },
      { label: 'Código aberto', href: '#codigo-aberto' },
      { label: 'Como funciona', href: '#planos' },
      { label: 'FAQ', href: '#faq' },
    ],
    cta: 'Ver planos',
    // Login desativado por enquanto.
    // login: { label: 'Entrar', href: '/login' },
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
    badge: 'SaaS · API · Integração clínica',
    headline: 'Audiometria digital que se conecta ao seu jeito de trabalhar.',
    subtitle:
      'Realize exames, gere laudos e integre resultados aos sistemas e equipamentos que a sua clínica já usa.',
    primaryCta: 'Ver planos',
    primaryHref: '#planos',
    secondaryCta: 'Falar com a equipe',
    secondaryHref: 'mailto:audiometria@ribeiraconnect.com.br',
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
    title: 'Como funciona na prática',
    subtitle: 'Um fluxo simples, do exame ao resultado integrado.',
    steps: [
      { number: '01', title: 'Conecte', description: 'Configure a clínica, a equipe e os equipamentos ou sistemas parceiros.' },
      { number: '02', title: 'Realize o exame', description: 'Conduza a audiometria com registro digital dos limiares e dados do paciente.' },
      { number: '03', title: 'Receba / Integre', description: 'Gere laudos e envie os resultados para onde precisar — PDF, histórico ou via API.' },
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
    ],
  },

  openSource: {
    id: 'codigo-aberto',
    badge: 'Código aberto',
    title: 'Um sistema aberto, construído em público.',
    text: 'O código do Audiogram é aberto e cada passo da construção é mostrado ao vivo. A meta é virar um software completo para a fonoaudiologia e, a partir dele, criar novos produtos para a saúde ocupacional. Queremos ouvir quem trabalha na área para definir como vamos entregar isso.',
    cards: [
      {
        icon: 'code',
        title: 'Código aberto',
        text: 'O código é público. Dá para ver, estudar e adaptar do seu jeito.',
      },
      {
        icon: 'eye',
        title: 'Construção em público',
        text: 'Cada etapa do desenvolvimento é mostrada abertamente, sem caixa-preta.',
      },
      {
        icon: 'users',
        title: 'Feito com quem é da área',
        text: 'Ouvimos quem usa no dia a dia para decidir o que vem a seguir.',
      },
    ],
    primaryCta: 'Conheça o projeto',
    secondaryCta: 'Comente LAUDO ou mande um direct',
  },

  pricing: {
    id: 'planos',
    badge: 'Como funciona',
    title: 'Instale e use sem pagar nada. A mensalidade é só para quem quer tudo pronto.',
    subtitle:
      'O Audiogram é um software livre (licença AGPLv3). Você pode auto-hospedar, ou deixar tudo pronto com a gente.',
    // Três planos — edite nomes, textos e itens aqui.
    plans: [
      {
        name: 'Community Edition',
        badge: 'Open Source',
        price: 'Livre para usar, para sempre',
        description:
          'Execute você mesmo, com suporte da comunidade. Adicione uma chave de licença quando estiver pronto.',
        cta: 'Leia a documentação de auto-hospedagem',
        ctaHref: 'https://github.com/rhenanteix/audiogram',
        secondaryCta: '',
        secondaryHref: '',
        includesLabel: 'Inclui:',
        items: [
          'Pesquisas em todos os canais',
          'Roda nos seus servidores, no seu banco de dados',
          'API e webhooks',
          'Suporte da comunidade',
        ],
        availability: 'Disponível hoje',
        availabilityType: 'available',
        featured: false,
        footnote: 'Auto-hospedado',
      },
      {
        name: 'Experience Suite',
        badge: 'Personalizado',
        price: 'Licença anual, orçamento sob consulta',
        description:
          'Tudo o que um programa empresarial precisa, em infraestrutura que você controla.',
        cta: 'Fale conosco',
        ctaHref: 'mailto:audiometria@ribeiraconnect.com.br',
        secondaryCta: 'Obtenha uma licença de teste',
        secondaryHref: 'mailto:audiometria@ribeiraconnect.com.br',
        includesLabel: 'Tudo do Community Edition, mais:',
        items: [
          'Feedback unificado, análise com IA e dashboards',
          'Fluxos de trabalho e alertas de responsáveis',
          'Single sign-on, papéis e logs de auditoria',
          'Suporte humano com SLA',
          'Um plano de sucesso de implantação',
        ],
        availability: 'Em breve',
        availabilityType: 'soon',
        featured: true,
        footnote: '',
      },
      {
        name: 'Experience Suite, gerenciado por nós',
        badge: 'Personalizado',
        price: 'Licença anual, orçamento sob consulta',
        description:
          'Nuvem dedicada: uma instância single-tenant que executamos na sua conta AWS, Azure ou GCP. Gerenciado pelo Audiogram: nossa nuvem na UE ou Arábia Saudita.',
        cta: 'Fale conosco',
        ctaHref: 'mailto:audiometria@ribeiraconnect.com.br',
        secondaryCta: '',
        secondaryHref: '',
        includesLabel: 'Tudo do auto-hospedado, mais:',
        items: [
          'Nós executamos a instância para você',
          'Sua escolha de região',
          'O mesmo software, então você pode mudar depois',
        ],
        availability: 'Em breve',
        availabilityType: 'soon',
        featured: false,
        footnote:
          'Experimente o Experience Suite na sua própria instância por 15 dias. Obtenha uma licença de teste.',
      },
    ],
    note: 'Antes de fixar qualquer valor, queremos ouvir quem é da área. Sua opinião define o que entra em cada plano.',
    cta: 'Quero dar minha opinião',
  },

  faq: {
    title: 'Perguntas frequentes',
    items: [
      {
        question: 'Quanto custa?',
        answer:
          'O preço ainda será definido conforme o uso (SaaS, API ou integração). Fale com a equipe para receber uma proposta adequada ao seu cenário.',
      },
      {
        question: 'Como funciona a integração com outros sistemas?',
        answer:
          'Oferecemos uma API para integração com seus sistemas e também compatibilidade com equipamentos e softwares de audiometria já usados na clínica.',
      },
      {
        question: 'Os dados dos pacientes são seguros?',
        answer:
          'Tratamos dados de saúde com cuidado, com controle de acesso e práticas de segurança. Detalhes completos constam na Política de Privacidade.',
      },
      {
        question: 'Vocês oferecem suporte?',
        answer:
          'Sim. A equipe acompanha a implantação e o uso da plataforma. Fale conosco para entender os canais e horários de atendimento.',
      },
      {
        question: 'Quais equipamentos são compatíveis?',
        answer:
          'A compatibilidade depende do equipamento e do software. Consulte a equipe informando o modelo que você utiliza para confirmarmos a integração.',
      },
      {
        question: 'Preciso instalar algo para usar?',
        answer:
          'Não. No formato SaaS, o acesso é feito direto pelo navegador. Para API e integrações, a implementação é feita pela sua equipe técnica.',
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