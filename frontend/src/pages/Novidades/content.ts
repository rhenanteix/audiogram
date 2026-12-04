export interface ReleaseItem {
  titulo: string
  descricao: string
}

export interface Release {
  versao: string
  data: string
  titulo: string
  itens: ReleaseItem[]
}

export const novidadesContent = {
  badge: 'Novidades',
  titulo: 'Melhorias desenvolvidas e entregues',
  subtitulo:
    'Acompanhe o que foi construído e disponibilizado para a sua clínica. Esta lista é curada pela equipe e reflete as entregas mais recentes.',
  repositorio: 'https://github.com/rhenanteix/audiogram',
  releasesUrl: 'https://github.com/rhenanteix/audiogram/releases',
  releases: [
    {
      versao: 'Entrega de hoje',
      data: '2026-12-04',
      titulo: 'Perfil editável, menu reorganizado e central de feedback',
      itens: [
        {
          titulo: 'Edição de perfil',
          descricao:
            'O profissional agora pode atualizar a própria especialidade e o conselho (ex.: CREFONO) direto no perfil.',
        },
        {
          titulo: 'Menu lateral reorganizado',
          descricao:
            'Menu mais enxuto, com a seção “Medicina do Trabalho e Segurança do Trabalho” e acesso rápido a Novidades e Suporte.',
        },
        {
          titulo: 'Central de feedback',
          descricao:
            'Envio de melhorias, problemas, dicas e ideias direto para o GitHub, além do painel de entregas e suporte via WhatsApp.',
        },
      ],
    },
    {
      versao: 'v1.0',
      data: '2026-12-04',
      titulo: 'Página de preços dedicada e identidade visual',
      itens: [
        {
          titulo: 'Página /pricing',
          descricao: 'Plano Open Source em destaque, Clínica Pro e Enterprise com nova identidade.',
        },
        {
          titulo: 'Landing renovada',
          descricao: 'Tema navy, cards com gradiente e aviso de novos produtos de SST.',
        },
      ],
    },
    {
      versao: 'v1.0',
      data: '2026-12-04',
      titulo: 'Infraestrutura e qualidade',
      itens: [
        {
          titulo: 'CI/CD',
          descricao: 'Pipeline de lint, typecheck, build e testes com Postgres efêmero.',
        },
        {
          titulo: 'Banco de dados',
          descricao: 'Índices de desempenho e migrações versionadas com Alembic.',
        },
      ],
    },
  ] as Release[],
}