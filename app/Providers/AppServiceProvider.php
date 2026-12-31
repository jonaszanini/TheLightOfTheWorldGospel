<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;
use Laravel\Cashier\Cashier;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        Cashier::ignoreRoutes();
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        RateLimiter::for('contact', function (Request $request) {
            return Limit::perMinute(3)->by($request->ip());
        });

        RateLimiter::for('ingest', function (Request $request) {
            $perMinute = (int) config('ingest.rate_limit_per_minute', 60);

            return Limit::perMinute($perMinute)->by(
                $request->user()?->currentAccessToken()?->id ?? $request->ip()
            );
        });

        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(6)->by($request->ip()));

        RateLimiter::for('register', fn (Request $request) => Limit::perMinute(5)->by($request->ip()));

        RateLimiter::for('adult-gate', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        RateLimiter::for('password-reset', fn (Request $request) => Limit::perMinute(6)->by($request->ip()));

        RateLimiter::for('billing', fn (Request $request) => Limit::perMinute(10)->by(
            (string) ($request->user()?->id ?? $request->ip())
        ));

        RateLimiter::for('bonus-download', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        RateLimiter::for('google-nonce', function (Request $request) {
            $ipHash = hash_hmac('sha256', (string) ($request->ip() ?? ''), (string) config('app.key'));

            return Limit::perMinute(20)->by('gn:'.$ipHash);
        });

        RateLimiter::for('google-auth', function (Request $request) {
            $key = (string) config('app.key');
            $ipHash = hash_hmac('sha256', (string) ($request->ip() ?? ''), $key);
            $limits = [
                Limit::perMinute(10)->by('ga-ip:'.$ipHash),
            ];

            $email = $request->input('email');
            if (is_string($email) && trim($email) !== '') {
                $emailHash = hash_hmac('sha256', mb_strtolower(trim($email)), $key);
                $limits[] = Limit::perMinute(10)->by('ga-em:'.$emailHash);
            }

            return $limits;
        });
    }
}
