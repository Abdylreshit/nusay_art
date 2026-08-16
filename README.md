# Nusay Art

Монорепо из двух приложений:

- `backend/` — Laravel 13, headless JSON API (порт 8000)
- `frontend/` — Nuxt 4 с серверным рендерингом (порт 3000)

Браузер работает только с Nuxt. Запросы `/api/**` Nitro проксирует в Laravel
(`frontend/server/routes/api/[...].ts`), поэтому CORS не настраивается, а
страницам достаточно относительных путей вроде `/api/site`.

## Установка

```bash
npm install          # concurrently для корневых скриптов
npm run setup        # composer install, ключ, миграции, зависимости Nuxt
```

## Разработка

```bash
npm run dev          # поднимает Laravel и Nuxt одной командой
```

- Сайт: http://localhost:3000
- API напрямую: http://localhost:8000/api/site

Ctrl+C останавливает оба процесса.

## Тесты

```bash
npm test             # backend (PHPUnit) + frontend (Vitest)
npm run test:api
npm run test:web
```

Ключевая проверка — `frontend/tests/e2e/ssr.spec.ts`: данные из Laravel должны
присутствовать в сыром HTML. Это отличает работающий SSR от гидратации.
Laravel для этих тестов поднимается автоматически на порту 8001.

## Сборка и запуск

```bash
npm run build        # собирает Nuxt в frontend/.output
npm start            # запускает собранный сервер
```

Адрес бэкенда читается при старте из `NUXT_API_BASE`, а не вшивается в сборку —
один и тот же артефакт работает в любом окружении.

## Конфигурация

| Переменная | Файл | Назначение |
|---|---|---|
| `APP_NAME`, `APP_TAGLINE` | `backend/.env` | Отдаются эндпоинтом `/api/site` |
| `NUXT_API_BASE` | `frontend/.env` | Адрес Laravel для прокси Nitro |

Требуется PHP 8.3+ и Node `^22.19.0 || ^24.11.0 || >=26`.

Дизайн-документ: [docs/superpowers/specs/2026-08-16-nuxt4-ssr-design.md](docs/superpowers/specs/2026-08-16-nuxt4-ssr-design.md)
