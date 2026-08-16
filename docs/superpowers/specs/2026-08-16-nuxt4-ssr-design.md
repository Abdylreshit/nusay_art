# Дизайн: SSR-фронтенд на Nuxt 4 поверх Laravel API

Дата: 2026-08-16
Статус: утверждён

## Задача

Добавить в проект `nusay_art` серверный рендеринг на Nuxt 4. Сейчас проект — чистый
скелет Laravel 13 (PHP 8.4, SQLite, Vite 8 + Tailwind 4) с единственным роутом `/`,
отдающим `welcome.blade.php`. Прикладного кода нет.

## Принятые решения

| Решение | Выбор |
|---|---|
| Роль Laravel | Headless: только JSON API |
| Размещение | Монорепо `backend/` + `frontend/` |
| Аутентификация | Не нужна на этом этапе (только публичные страницы) |
| Объём | Каркас + одна сквозная страница |
| Dev-запуск | Одна команда из корня через `concurrently` |
| Связь Nuxt ↔ Laravel | Прокси через Nitro (без CORS) |
| Фронт-обвязка Laravel | Удаляется, Tailwind переезжает в Nuxt |

## Целевая структура

```
nusay_art/
├── package.json                      # корневой: concurrently + dev/build/setup
├── backend/                          # текущий Laravel целиком
│   ├── app/ bootstrap/ config/ database/ public/ routes/ storage/ tests/ vendor/
│   ├── artisan  composer.json  phpunit.xml  .env  .env.example
│   └── routes/api.php                # новый
├── frontend/                         # новый Nuxt 4.5.2
│   ├── nuxt.config.ts
│   ├── package.json
│   ├── .env  .env.example
│   ├── app/
│   │   ├── app.vue
│   │   ├── assets/css/main.css       # Tailwind 4
│   │   └── pages/index.vue
│   ├── server/routes/api/[...].ts    # прокси в Laravel
│   └── tests/e2e/ssr.spec.ts
└── docs/superpowers/specs/
```

`frontend/app/` (Nuxt 4 srcDir) и `backend/app/` (Laravel) не конфликтуют —
разные директории.

## Компоненты

### Корневой `package.json`

Единственная задача — оркестрация двух процессов. Никакого прикладного кода.

- `dev` — `concurrently` поднимает `php backend/artisan serve --port=8000`
  и `npm --prefix frontend run dev` (порт 3000), с цветными префиксами `api`/`web`.
- `build` — сборка Nuxt.
- `setup` — установка зависимостей обеих сторон для чистого клона.

Зависимость: `concurrently` (переезжает из удаляемого `backend/package.json`).

### `backend/` — Laravel как API

Переезжает всё содержимое текущего корня, включая `vendor/`, `.env` и
`database/database.sqlite` — переустановка зависимостей и пересоздание БД не
требуются. `APP_URL=http://localhost:8000` остаётся без изменений.

Удаляются: `vite.config.js`, `package.json`, `resources/js/`, `resources/css/`,
`resources/views/welcome.blade.php`. Директория `resources/views/` остаётся пустой —
понадобится для писем.

Команда `artisan dev` перестаёт запускать Vite через `DevCommands::except('vite')`
в `AppServiceProvider::boot()`. Правка именно там, а не в `composer.json`: список
dev-процессов задаётся кодом (`DevCommands::registerDefaults()` регистрирует Vite
безусловно), поэтому изменение composer-скрипта его бы не убрало.

Из composer-скрипта `setup` уходят `npm install` и `npm run build` — установка
фронтенда переезжает в корневой `setup`.

`routes/web.php` очищается от роута `/` — публичные страницы теперь рендерит Nuxt.
Health-check `/up` остаётся (настроен в `bootstrap/app.php`).

`routes/api.php` — новый файл, регистрируется вручную в `bootstrap/app.php`:

```php
->withRouting(
    web: __DIR__.'/../routes/web.php',
    api: __DIR__.'/../routes/api.php',
    commands: __DIR__.'/../routes/console.php',
    health: '/up',
)
```

Ручная регистрация вместо `php artisan install:api`: последняя тянет Sanctum,
который на этом этапе не нужен.

Единственный эндпоинт — `GET /api/site`:

```json
{ "name": "Nusay Art", "tagline": "...", "generated_at": "2026-08-16T12:00:00+00:00" }
```

Данные берутся из конфига приложения, БД не задействована. Ключ `tagline`
добавляется в `config/app.php` и переопределяется переменной `APP_TAGLINE`.

Обработка ошибок уже настроена: `shouldRenderJsonWhen` в `bootstrap/app.php` отдаёт
JSON для всех путей `api/*`. Изменений не требуется.

### `frontend/` — Nuxt 4 с SSR

Ставится через `npm create nuxt@latest` (версия 4.5.2).

Tailwind 4 подключается плагином `@tailwindcss/vite` в секции `vite.plugins`
конфига Nuxt, а `app/assets/css/main.css` с директивой `@import "tailwindcss"`
регистрируется в `css: []`. Модуль `@nuxtjs/tailwindcss` не используется: он
рассчитан на Tailwind 3 с его `tailwind.config.js`, тогда как в Tailwind 4
конфигурация живёт в CSS. Пакет `@tailwindcss/vite` уже стоит в текущем
Laravel-проекте и просто переезжает во `frontend/`.

`ssr: true` — значение по умолчанию, явно фиксируется в конфиге.

`runtimeConfig.apiBase` со значением по умолчанию `http://127.0.0.1:8000`,
переопределяется переменной окружения `NUXT_API_BASE`.

**Прокси.** `server/routes/api/[...].ts` перенаправляет все `/api/**` в Laravel:

```ts
export default defineEventHandler((event) => {
  const { apiBase } = useRuntimeConfig(event)
  return proxyRequest(event, apiBase + event.path)
})
```

Выбран catch-all роут, а не `routeRules.proxy`, сознательно: `routeRules` вшивает
адрес бэкенда в бандл на этапе сборки, а `runtimeConfig` читается при старте
процесса. Один и тот же собранный артефакт переезжает между окружениями сменой
`NUXT_API_BASE`.

**Страница.** `app/pages/index.vue` получает данные через
`useFetch('/api/site')` и рендерит их. Относительный путь работает одинаково
на сервере и в браузере — отдельный `baseURL` не нужен.

## Поток данных

```
Браузер → GET localhost:3000/          → Nuxt SSR
                                          └→ useFetch('/api/site')
                                             → Nitro server route
                                             → GET 127.0.0.1:8000/api/site
                                             → Laravel → JSON
                                          ← готовый HTML с данными
```

Клиентские запросы идут тем же путём через Nitro. Единый origin, поэтому
CORS не настраивается вообще.

## Обработка ошибок

- **Laravel недоступен.** `proxyRequest` бросает, Nitro отвечает 502. Страница
  проверяет `error` из `useFetch` и рендерит fallback-состояние. Упавший бэкенд
  даёт деградацию контента, а не падение SSR целиком.
- **Ошибка внутри Laravel.** Возвращается JSON с кодом 4xx/5xx (уже настроено
  в `bootstrap/app.php`), прокси передаёт его как есть.

## Тестирование

- **Backend** (PHPUnit, `backend/tests/Feature/SiteApiTest.php`): `GET /api/site`
  возвращает 200 и JSON с ключами `name`, `tagline`, `generated_at`.
- **Frontend** (Vitest + `@nuxt/test-utils`, `frontend/tests/e2e/ssr.spec.ts`):
  поднимает Nuxt в SSR-режиме, запрашивает `/` и проверяет наличие значения
  `tagline` в сыром HTML, плюс отдельно проверяет работу прокси `/api/**`.
  Laravel для прогона поднимается автоматически на порту 8001 через
  `globalSetup` (`frontend/tests/laravel-server.ts`), чтобы тесты не зависели
  от вручную запущенного dev-сервера и не конфликтовали с ним за порт 8000.

Второй тест — ключевой критерий приёмки всей задачи. Присутствие данных в сыром
HTML отличает работающий SSR от гидратации, подтягивающей данные после загрузки.
Ручной эквивалент: `curl -s localhost:3000 | grep tagline`.

## Требования к окружению

Nuxt 4.5 требует Node `^22.19.0 || ^24.11.0 || >=26.0.0`. Установлен v22.19.0 —
ровно нижняя граница. Работает, но апгрейд до 24 LTS желателен.

## Вне объёма

- Аутентификация (Sanctum) — добавляется отдельным этапом при необходимости.
- Предметная область (модели работ, галерея, миграции).
- Продакшн-деплой: процесс-менеджер для Node (systemd/PM2) и nginx перед обоими
  приложениями. Прокси через `runtimeConfig` продолжит работать без изменений кода.
