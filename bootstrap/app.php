<?php

use App\Http\Middleware\AddAdminNoIndexHeaders;
use App\Http\Middleware\AddPrivatePageNoIndexHeaders;
use App\Http\Middleware\AddSecurityHeaders;
use App\Http\Middleware\EnsureActiveMember;
use App\Http\Middleware\EnsureAdultGatePassed;
use App\Http\Middleware\EnsureIngestAbility;
use App\Http\Middleware\EnsureIngestServiceUser;
use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Middleware\EnsureUserIsAdmin;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\LimitRequestPayloadSize;
use App\Http\Middleware\SetLocale;
use App\Services\Billing\StripeBillingConfig;
use App\Support\I18n;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            Route::middleware('web')->group(base_path('routes/admin.php'));
            Route::middleware('web')->group(base_path('routes/auth.php'));
            Route::middleware('web')->group(base_path('routes/billing.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: [
            I18n::COOKIE_NAME,
        ]);

        $middleware->validateCsrfTokens(except: [
            'stripe/webhook',
        ]);

        $middleware->web(append: [
            AddSecurityHeaders::class,
            EnsureUserIsActive::class,
            SetLocale::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'active' => EnsureUserIsActive::class,
            'admin' => EnsureUserIsAdmin::class,
            'admin.noindex' => AddAdminNoIndexHeaders::class,
            'ingest.ability' => EnsureIngestAbility::class,
            'ingest.service' => EnsureIngestServiceUser::class,
            'adult.gate' => EnsureAdultGatePassed::class,
            'member' => EnsureActiveMember::class,
            'payload.max' => LimitRequestPayloadSize::class,
            'private.noindex' => AddPrivatePageNoIndexHeaders::class,
        ]);

        $middleware->redirectGuestsTo(function (Request $request) {
            if ($request->is('admin') || $request->is('admin/*')) {
                return route('admin.login');
            }

            if ($request->is('account') || $request->is('account/*')
                || $request->is('profile') || $request->is('profile/*')
                || $request->is('members') || $request->is('members/*')
                || $request->is('join/checkout')) {
                return route('login');
            }

            return '/';
        });
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })
    ->booting(function () {
        if (StripeBillingConfig::isLiveSecretForbidden()) {
            throw new RuntimeException('STRIPE_SECRET must not use live keys (sk_live_). Stripe stays in test mode until Jonas approves live mode.');
        }
    })
    ->create();
