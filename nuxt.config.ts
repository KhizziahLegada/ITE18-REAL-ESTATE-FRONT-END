// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  app: {
    head: {
      title: 'Atelier Estate | Property, Considered',
      meta: [
        { name: 'description', content: 'Discover thoughtfully selected homes and connect with property professionals at Atelier Estate.' }
      ]
    }
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api',
      apiCredentials: process.env.NUXT_PUBLIC_API_CREDENTIALS || 'same-origin',
      authMode: process.env.NUXT_PUBLIC_AUTH_MODE || 'demo'
    }
  },
  vite: {
    plugins: [tailwindcss()]
  }
})
