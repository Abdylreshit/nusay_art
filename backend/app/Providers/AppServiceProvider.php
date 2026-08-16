<?php

namespace App\Providers;

use Illuminate\Foundation\DevCommands;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Фронтенд живёт в отдельном Nuxt-приложении, поэтому "artisan dev"
        // не должен пытаться поднять Vite — здесь его больше нет.
        DevCommands::except('vite');
    }
}
