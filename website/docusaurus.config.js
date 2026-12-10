module.exports = {
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/rhenanteix/audiogram/edit/main/',
          routeBasePath: '/',
          path: '../docs',
          include: ['introducao.mdx', 'guias/**/*.{md,mdx}', 'api/**/*.{md,mdx}', 'desenvolvimento/**/*.{md,mdx}', 'self-hosting/**/*.{md,mdx}'],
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
  url: process.env.DOCUSAURUS_URL || 'https://audiogram.ribeiraconnect.com.br',
  baseUrl: process.env.DOCUSAURUS_BASE_URL || '/docs/',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  markdown: { hooks: { onBrokenMarkdownLinks: 'throw' } },
  favicon: 'img/favicon.ico',
  organizationName: 'rhenanteix',
  projectName: 'audiogram',
  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },
  themeConfig: {
    colorMode: { defaultMode: 'light', respectPrefersColorScheme: true },
    navbar: {
      title: 'Audiogram',
      logo: {
        alt: 'Audiogram Logo',
        src: 'img/logo.svg',
      },
      items: [
        { href: 'https://audiogram.ribeiraconnect.com.br/', label: 'Voltar ao site', position: 'right' },
        { href: 'https://audiogram.ribeiraconnect.com.br/login', label: 'Acessar plataforma ↗', position: 'right', className: 'docs-app-link' },
        {
          type: 'docSidebar',
          sidebarId: 'documentation',
          label: 'Documentação',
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
              to: '/self-hosting/arquitetura',
            },
            {
              label: 'Instalação Rápida',
              to: '/self-hosting/instalacao-rapida',
            },
            {
              label: 'Segurança',
              to: '/self-hosting/seguranca',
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
