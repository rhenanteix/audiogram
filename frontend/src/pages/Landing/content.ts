export const content = {
  brand: {
    name: 'Audiogram',
    tagline: 'Audiometria digital',
  },

  nav: {
    links: [
      { label: 'Produto', href: '#produto' },
      { label: 'Como funciona', href: '#como-funciona' },
      { label: 'Para desenvolvedores', href: '#desenvolvedores' },
      { label: 'FAQ', href: '#faq' },
    ],
    cta: 'Agendar demonstração',
    login: { label: 'Entrar', href: '/login' },
  },

  hero: {
    badge: 'SaaS · API · Integração clínica',
    headline: 'Audiometria digital que se conecta ao seu jeito de trabalhar.',
    subtitle:
      'Realize exames, gere laudos e integre resultados aos sistemas e equipamentos que a sua clínica já usa.',
    primaryCta: 'Agendar demonstração',
    secondaryCta: 'Falar com a equipe',
    note: 'Sem compromisso. Conheça a plataforma e tire suas dúvidas com a nossa equipe.',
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

  developers: {
    title: 'Para desenvolvedores',
    subtitle: 'Integre a audiometria ao seu produto com uma API simples e previsível.',
    bullets: [
      'Documentação clara e exemplos prontos.',
      'Sandbox para testar integrações com segurança.',
      'Resposta estruturada e pronta para o seu frontend.',
    ],
    codeTitle: 'Exemplo ilustrativo (fictício)',
    code: `POST /v1/audiometrias
Authorization: Bearer <sua-chave>

{
  "paciente": { "nome": "Exemplo", "nascimento": "1990-01-01" },
  "exame": {
    "tipo": "tonal",
    "limiares": [
      { "frequencia": 1000, "via": "aerea", "orelha": "direita", "db": 20 }
    ]
  }
}`,
    cta: 'Ver documentação',
    ctaSecondary: 'Acessar sandbox',
    note: 'Código meramente ilustrativo. Endpoints e payloads reais serão disponibilizados na documentação.',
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

  contact: {
    title: 'Agende uma demonstração',
    subtitle: 'Conte um pouco sobre você e a sua clínica. Nossa equipe entra em contato.',
    fields: {
      name: 'Nome',
      email: 'E-mail',
      company: 'Empresa / Clínica',
      interest: 'Tipo de interesse',
      message: 'Mensagem (opcional)',
    },
    interestOptions: ['SaaS', 'API', 'Integração'],
    consentLabel: 'Concordo com o uso dos meus dados para contato, conforme a',
    privacyLink: 'Política de Privacidade',
    submit: 'Enviar pedido',
    successTitle: 'Recebemos o seu pedido!',
    successMessage: 'Em breve a nossa equipe entrará em contato pelo e-mail informado.',
    errorTitle: 'Não foi possível enviar',
    errorMessage: 'Confira os campos e tente novamente.',
  },

  footer: {
    tagline: 'Audiometria digital para clínicas, profissionais e desenvolvedores.',
    links: [
      { label: 'Produto', href: '#produto' },
      { label: 'Como funciona', href: '#como-funciona' },
      { label: 'Para desenvolvedores', href: '#desenvolvedores' },
      { label: 'FAQ', href: '#faq' },
    ],
    contactLabel: 'Contato',
    contactEmail: 'contato@audiogram.app',
    login: { label: 'Entrar na plataforma', href: '/login' },
    privacy: 'Política de Privacidade',
    copyright: '© {ano} Audiogram. Todos os direitos reservados.',
  },
} as const

export type Interest = (typeof content.contact.interestOptions)[number]