<script setup lang="ts">
type Site = {
  name: string
  tagline: string
  generated_at: string
}

const { data: site, error } = await useFetch<Site>('/api/site')

useHead(() => ({
  title: site.value?.name ?? 'Nusay Art',
}))
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
    <template v-if="site">
      <h1 class="text-4xl font-semibold tracking-tight">
        {{ site.name }}
      </h1>
      <p class="mt-3 text-lg text-neutral-600">
        {{ site.tagline }}
      </p>
      <p class="mt-8 text-sm text-neutral-400">
        Отрендерено на сервере: {{ site.generated_at }}
      </p>
    </template>

    <!--
      Если Laravel недоступен, прокси отдаёт 5xx. Страница деградирует до
      этого блока вместо того, чтобы уронить весь SSR.
    -->
    <template v-else>
      <h1 class="text-4xl font-semibold tracking-tight">
        Nusay Art
      </h1>
      <p class="mt-3 text-lg text-neutral-600">
        Данные сайта временно недоступны.
      </p>
      <p v-if="error" class="mt-8 text-sm text-neutral-400">
        API ответил ошибкой {{ error.statusCode ?? 'без кода' }}.
      </p>
    </template>
  </main>
</template>
