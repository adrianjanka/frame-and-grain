// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Analogfotografie – Filmempfehlung & Labor',
      titleTemplate: '%s · latenta.dev',
      htmlAttrs: { lang: 'de' },
      meta: [
        {
          name: 'description',
          content:
            'latenta.dev hilft Analog-Einsteiger:innen bei der Filmwahl: Fragebogen oder KI-Bildanalyse, Filmstock-Datenbank und Entwicklungsassistent für 35mm.',
        },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'latenta.dev' },
        { property: 'og:locale', content: 'de_CH' },
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      script: [
        {
          innerHTML: `(function(){try{var t=localStorage.getItem('latenta-theme');if(t==='light')document.documentElement.classList.remove('dark');else document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}})()`,
          type: 'text/javascript',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    directusUrl: process.env.DIRECTUS_URL,
    directusToken: process.env.DIRECTUS_TOKEN,
    anthropicApiKey: process.env.ANTHROPIC_API_KEY,
    public: {
      directusUrl: process.env.NUXT_PUBLIC_DIRECTUS_URL,
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://latenta.dev',
    },
  },
})
