import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    // Laravel поднимается один раз на весь прогон.
    globalSetup: ['./tests/laravel-server.ts'],
    // e2e-тесты поднимают собственный сервер Nuxt, старт которого небыстрый.
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
})
