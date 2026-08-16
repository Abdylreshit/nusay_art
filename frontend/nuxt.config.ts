import tailwindcss from '@tailwindcss/vite'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Серверный рендеринг — суть этого приложения, фиксируем явно.
  ssr: true,

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  runtimeConfig: {
    // Адрес Laravel API. Читается при старте процесса, а не на сборке,
    // поэтому один и тот же артефакт работает в любом окружении.
    // Переопределяется переменной NUXT_API_BASE.
    apiBase: 'http://127.0.0.1:8000',
  },
})
