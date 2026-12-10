module.exports = {
  documentation: [
    'introducao',
    { type: 'category', label: 'Plataforma', collapsed: false, items: ['guias/primeiros-passos', 'guias/audiometria', 'guias/pacientes', 'guias/avaliacoes', 'guias/administracao'] },
    { type: 'category', label: 'Desenvolvedores', collapsed: false, items: ['api/visao-geral', 'api/endpoints', 'desenvolvimento/ambiente', 'desenvolvimento/arquitetura', 'desenvolvimento/contribuicao', 'desenvolvimento/publicacao'] },
    {
      type: 'category',
      label: 'Self-Hosted',
      collapsed: false,
      items: [
        'self-hosting/arquitetura',
        'self-hosting/prerequisitos',
        'self-hosting/instalacao-rapida',
        'self-hosting/configuracao',
        'self-hosting/dominio-https',
        'self-hosting/smtp',
        'self-hosting/postgresql',
        'self-hosting/backups',
        'self-hosting/atualizacao',
        'self-hosting/seguranca',
        'self-hosting/solucao-problemas',
      ],
    },
  ],
};
