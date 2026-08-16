<?php

use App\Http\Controllers\Api\SiteController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Эти маршруты обслуживают Nuxt-приложение из frontend/. Запросы приходят
| через прокси Nitro, поэтому CORS здесь не настраивается — для браузера
| источник всегда один и тот же.
|
*/

Route::get('/site', SiteController::class);
