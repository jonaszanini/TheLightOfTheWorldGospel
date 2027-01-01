<?php

namespace App\Http\Middleware;

use App\Services\Billing\StripeBillingConfig;
use App\Services\Security\AdultGate;
use App\Support\I18n;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $isAuthSurface = $request->is('login', 'register', 'account', 'account/*', 'profile', 'profile/*');
        $googleEnabled = $isAuthSurface && config('services.google_auth.enabled') === true;

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'isAdmin' => $request->user()->isAdmin(),
                    'country' => $request->user()->country,
                    'hasVerifiedEmail' => $request->user()->hasVerifiedEmail(),
                    'subscriptionActive' => $request->user()->hasActiveMembership(),
                    'authProvider' => $request->user()->authProvider(),
                    'hasPassword' => $request->user()->hasPassword(),
                    'hasGoogleLinked' => $request->user()->hasGoogleLinked(),
                ] : null,
            ],
            'googleAuth' => [
                'enabled' => $googleEnabled,
                'webClientId' => $googleEnabled ? (config('services.google_auth.web_client_id') ?: null) : null,
            ],
            'adultGatePassed' => fn () => AdultGate::passed($request),
            'checkoutEnabled' => fn () => StripeBillingConfig::checkoutIsEnabled(),
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
            ],
            'locale' => fn () => app()->getLocale(),
            'supportedLocales' => fn () => I18n::supportedLocalesMeta(),
            'i18n' => fn () => I18n::messages(app()->getLocale()),
            'youtubeChannelUrl' => (string) config('site.youtube_channel_url'),
            'siteDomain' => (string) config('site.production_domain'),
        ];
    }
}
