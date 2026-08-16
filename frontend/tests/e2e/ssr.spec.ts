import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { $fetch, setup } from '@nuxt/test-utils/e2e'
import { LARAVEL_TEST_URL } from '../laravel-server'

/**
 * Ключевая проверка всей связки: данные из Laravel должны присутствовать
 * в сыром HTML. Именно это отличает работающий SSR от гидратации, которая
 * подтягивает данные уже после загрузки страницы.
 *
 * Laravel поднимается отдельным процессом в globalSetup ниже.
 */
describe('SSR', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('../..', import.meta.url)),
    server: true,
    browser: false,
    nuxtConfig: {
      runtimeConfig: { apiBase: LARAVEL_TEST_URL },
    },
  })

  it('рендерит данные из Laravel API в разметку, отданную сервером', async () => {
    const html = await $fetch<string>('/')

    expect(html).toContain('Nusay Art')
    expect(html).toContain('Contemporary art from Turkmenistan')
    expect(html).not.toContain('Данные сайта временно недоступны')
  })

  it('проксирует /api/** в Laravel', async () => {
    const site = await $fetch<{ name: string, tagline: string, generated_at: string }>('/api/site')

    expect(site).toMatchObject({
      name: expect.any(String),
      tagline: expect.any(String),
      generated_at: expect.any(String),
    })
  })
})
