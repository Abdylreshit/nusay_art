/**
 * Прокси всех запросов /api/** в Laravel.
 *
 * Благодаря этому браузер и SSR обращаются к одному источнику, поэтому CORS
 * не нужен, а страницам достаточно относительных путей вроде '/api/site'.
 */
export default defineEventHandler((event) => {
  const { apiBase } = useRuntimeConfig(event)

  return proxyRequest(event, apiBase + event.path)
})
