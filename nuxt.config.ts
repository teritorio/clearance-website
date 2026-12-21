export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxtjs/seo',
    '@nuxt/image',
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      link: [
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
      ],
      meta: [
        { name: 'theme-color', content: '#ffbb00' },
        { property: 'og:image', content: 'https://clearance.teritorio.xyz/og-image.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:image', content: 'https://clearance.teritorio.xyz/og-image.png' },
      ],
    },
  },

  site: {
    url: 'https://clearance.teritorio.xyz',
    name: 'Clearance',
    defaultLocale: 'fr',
    trailingSlash: false,
  },

  schemaOrg: {
    identity: {
      type: 'Organization',
      name: 'Teritorio',
      url: 'https://teritorio.fr',
      logo: 'https://www.teritorio.fr/wp-content/themes/teritorio/assets/images/favicon/favicon-194x194.png',
    },
  },

  robots: {
    groups: [
      {
        userAgent: ['*'],
        disallow: ['/api/', '/*/validators', '/*/changes_logs'],
      },
    ],
  },

  sitemap: {
    autoLastmod: true,
    exclude: ['/fr/how-it-works', '/en/how-it-works', '/es/how-it-works'],
  },

  linkChecker: {
    runOnBuild: true,
    failOnError: true,
  },

  ogImage: {
    enabled: false,
  },

  i18n: {
    baseUrl: 'https://clearance.teritorio.xyz',
    strategy: 'prefix_and_default',
    defaultLocale: 'fr',
    langDir: 'locales',
    locales: [
      { code: 'en', name: 'English', language: 'en-US', file: 'en.ts' },
      { code: 'fr', name: 'Français', language: 'fr-FR', file: 'fr.ts' },
      { code: 'es', name: 'Español', language: 'es-ES', file: 'es.ts' },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      redirectOn: 'root',
    },
  },

  typescript: {
    strict: true,
    typeCheck: true,
  },

  nitro: {
    prerender: {
      routes: [
        // Root routes for default locale (prefix_and_default strategy)
        '/',
        '/contact',
        '/news',
        '/how-it-works',
        '/how-it-works/replication',
        '/how-it-works/locha',
        '/how-it-works/semantic',
        '/how-it-works/rules',
        '/how-it-works/feedback-loop',
        '/how-it-works/roadmap',
        // Prefixed routes for all locales
        ...(['fr', 'en', 'es'].flatMap(locale => [
          `/${locale}`,
          `/${locale}/contact`,
          `/${locale}/news`,
          `/${locale}/how-it-works`,
          `/${locale}/how-it-works/replication`,
          `/${locale}/how-it-works/locha`,
          `/${locale}/how-it-works/semantic`,
          `/${locale}/how-it-works/rules`,
          `/${locale}/how-it-works/feedback-loop`,
          `/${locale}/how-it-works/roadmap`,
        ])),
      ],
    },
  },

  colorMode: {
    preference: 'light',
  },

  vite: {
    optimizeDeps: {
      exclude: ['@tiptap/core', '@tiptap/pm', '@tiptap/extension-list'],
    },
  },

  compatibilityDate: '2025-03-24',
  devtools: { enabled: true },
})
