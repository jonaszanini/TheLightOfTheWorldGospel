<?php

namespace App\Http\Middleware;

use App\Services\Billing\StripeBillingConfig;
use App\Services\Security\AdultGate;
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
                ] : null,
            ],
            'adultGatePassed' => fn () => AdultGate::passed($request),
            'membershipOpensSoon' => fn () => ! StripeBillingConfig::checkoutIsConfigured(),
            'flash' => [
                'status' => fn () => $request->session()->get('status'),
            ],
            'youtubeChannelUrl' => (string) config('site.youtube_channel_url'),
            'siteDomain' => (string) config('site.production_domain'),
        ];
    }
}
