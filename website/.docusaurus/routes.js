import React from 'react';
import ComponentCreator from '@docusaurus/ComponentCreator';

export default [
  {
    path: '/audiogram/blog',
    component: ComponentCreator('/audiogram/blog', '766'),
    exact: true
  },
  {
    path: '/audiogram/',
    component: ComponentCreator('/audiogram/', 'b74'),
    routes: [
      {
        path: '/audiogram/',
        component: ComponentCreator('/audiogram/', 'fcb'),
        routes: [
          {
            path: '/audiogram/',
            component: ComponentCreator('/audiogram/', '022'),
            routes: [
              {
                path: '/audiogram/self-hosting/arquitetura',
                component: ComponentCreator('/audiogram/self-hosting/arquitetura', '7c3'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/atualizacao',
                component: ComponentCreator('/audiogram/self-hosting/atualizacao', '0be'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/backups',
                component: ComponentCreator('/audiogram/self-hosting/backups', '13e'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/configuracao',
                component: ComponentCreator('/audiogram/self-hosting/configuracao', '125'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/dominio-https',
                component: ComponentCreator('/audiogram/self-hosting/dominio-https', 'be9'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/instalacao-rapida',
                component: ComponentCreator('/audiogram/self-hosting/instalacao-rapida', 'f71'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/postgresql',
                component: ComponentCreator('/audiogram/self-hosting/postgresql', '39a'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/prerequisitos',
                component: ComponentCreator('/audiogram/self-hosting/prerequisitos', '16c'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/seguranca',
                component: ComponentCreator('/audiogram/self-hosting/seguranca', '941'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/smtp',
                component: ComponentCreator('/audiogram/self-hosting/smtp', 'f0f'),
                exact: true,
                sidebar: "selfHosting"
              },
              {
                path: '/audiogram/self-hosting/solucao-problemas',
                component: ComponentCreator('/audiogram/self-hosting/solucao-problemas', 'aa5'),
                exact: true,
                sidebar: "selfHosting"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '*',
    component: ComponentCreator('*'),
  },
];
