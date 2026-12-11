<?php

namespace App\Providers;

use App\Support\Content;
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
        // A content problem must never take the public site down.
        rescue(fn () => Content::applySeo());
    }
}
