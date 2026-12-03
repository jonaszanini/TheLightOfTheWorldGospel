<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Services\Billing\StripeBillingConfig;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JoinController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();
        $country = $user?->country ?? 'US';
        $currency = strtolower((string) $request->query('currency', StripeBillingConfig::currencyForCountry($country)));

        $available = StripeBillingConfig::availableCheckoutCurrencies();

        if (! in_array($currency, $available, true)) {
            $currency = $available[0] ?? 'cad';
        }

        $cad = config('membership.display.cad');

        return Inertia::render('Join/Show', [
            'subscriptionsLive' => StripeBillingConfig::subscriptionsAreLive(),
            'checkoutEnabled' => StripeBillingConfig::checkoutIsEnabled(),
            'checkoutConfigured' => StripeBillingConfig::checkoutIsConfigured(),
            'currency' => $currency,
            'availableCurrencies' => $available,
            'country' => strtoupper((string) $country),
            'subscriptionActive' => $user?->subscribed('default') ?? false,
            'pricing' => [
                'monthlyCad' => (int) ($cad['monthly_cents'] ?? 0),
                'yearlyCad' => (int) ($cad['yearly_cents'] ?? 0),
                'trialDays' => (int) config('membership.trial_days', 0),
            ],
            'waitlistConsent' => (string) config('membership.waitlist.consent_text'),
            'status' => session('status'),
        ]);
    }

    public function unavailable(): Response
    {
        return Inertia::render('Join/Unavailable', [
            'message' => 'Membership checkout is not available yet.',
        ]);
    }
}
