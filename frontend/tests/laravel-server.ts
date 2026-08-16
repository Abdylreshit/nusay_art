import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

export const LARAVEL_TEST_PORT = 8001
export const LARAVEL_TEST_URL = `http://127.0.0.1:${LARAVEL_TEST_PORT}`

/**
 * Поднимает Laravel на отдельном порту на время e2e-тестов, чтобы прогон
 * не зависел от того, запущен ли dev-сервер вручную, и не конфликтовал с ним.
 */
export async function setup() {
  const backendDir = fileURLToPath(new URL('../../backend', import.meta.url))

  const laravel = spawn(
    'php',
    ['artisan', 'serve', '--port', String(LARAVEL_TEST_PORT)],
    { cwd: backendDir, stdio: 'ignore' },
  )

  // Перекрывает NUXT_API_BASE из .env: dotenv не трогает уже заданные
  // переменные, поэтому дочерний процесс Nuxt получит именно тестовый порт.
  process.env.NUXT_API_BASE = LARAVEL_TEST_URL

  await waitUntilReachable(`${LARAVEL_TEST_URL}/up`)

  return () => {
    laravel.kill()
  }
}

async function waitUntilReachable(url: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url)
      if (response.ok) {
        return
      }
    }
    catch {
      // Сервер ещё не поднялся — пробуем снова.
    }

    await new Promise(resolve => setTimeout(resolve, 250))
  }

  throw new Error(`Laravel не поднялся на ${url} за ${timeoutMs} мс`)
}
