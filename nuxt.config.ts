// nuxt.config.ts
export default defineNuxtConfig({
  compatibilityDate: '2024-04-03',
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/tailwindcss'
  ],

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://127.0.0.1:8000/api',
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
    }
  },

  vite: {
    server: {
      allowedHosts: [
        'kianakey.store',
        'localhost'
      ]
    }
  }
})