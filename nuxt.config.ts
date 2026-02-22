// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  ssr: false,

  routeRules: {
    '/': { prerender: true }
  },

  compatibilityDate: '2025-01-15',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  runtimeConfig: {
    // Private keys that are only available on the server-side.
    // They can be accessed via useRuntimeConfig()

    mode: process.env.MODE || "production",

    // Keys that are exposed to the client side and the server side.
    // They can be accessed via useRuntimeConfig().public
    public: {
      appName: process.env.NUXT_APP_NAME,
      appVersion: process.env.NUXT_APP_VERSION,
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL,

      // Main API Base URL (e.g., for general backend communication)
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL,
    },
  }
})
