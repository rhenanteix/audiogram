module.exports = {
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/rhenanteix/audiogram/edit/main/',
          routeBasePath: '/docs',
          path: '../docs',
          include: ['self-hosting/**/*.{md,mdx}'],
          exclude: ['**/_*.{js,jsx,ts,tsx,md,mdx}', '**/_*/**', '**/*.test.{js,jsx,ts,tsx}', '**/__tests__/**'],
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      },
    ],
  ],
  title: 'Audiogram — Documentação',
  tagline: 'Software de Laudos Audiométricos White Label',
  url: process.env.DOCUSAURUS_URL || 'https://rhenanteix.github.io',
  baseUrl: process.env.DOCUSAURUS_BASE_URL || '/audiogram/docs/',
  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/favicon.ico',
  organizationName: 'rhenanteix',
  projectName: 'audiogram',
  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },
  themeConfig: {
    navbar: {
      title: 'Audiogram',
      logo: {
        alt: 'Audiogram Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'selfHosting',
          label: 'Self-Hosted',
          position: 'left',
        },
        {
          href: 'https://github.com/rhenanteix/audiogram',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentação',
          items: [
            {
              label: 'Arquitetura',
              to: '/docs/self-hosting/arquitetura',
            },
            {
              label: 'Instalação Rápida',
              to: '/docs/self-hosting/instalacao-rapida',
            },
            {
              label: 'Segurança',
              to: '/docs/self-hosting/seguranca',
            },
          ],
        },
        {
          title: 'Comunidade',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/rhenanteix/audiogram',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Audiogram.`,
    },
    prism: {
      theme: require('prism-react-renderer').themes.github,
      darkTheme: require('prism-react-renderer').themes.dracula,
    },
  },
};
