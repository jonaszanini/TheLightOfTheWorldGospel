<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Concerns\RendersInertiaWithSeo;
use App\Http\Controllers\Controller;
use App\Services\Billing\StripeBillingConfig;
use Illuminate\Http\Request;
use Inertia\Response;

class JoinController extends Controller
{
    use RendersInertiaWithSeo;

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
        $usd = config('membership.display.usd');
        $canonical = rtrim((string) config('site.canonical_url'), '/').'/join';

        return $this->renderInertiaWithSeo('Join/Show', [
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
                'monthlyUsd' => (int) ($usd['monthly_cents'] ?? 0),
                'yearlyUsd' => (int) ($usd['yearly_cents'] ?? 0),
                'trialDays' => (int) config('membership.trial_days', 0),
            ],
            'waitlistConsent' => (string) config('membership.waitlist.consent_text'),
            'marketingConsentText' => (string) config('membership.waitlist.marketing_consent_text'),
            'status' => session('status'),
        ], [
            'title' => 'Membership for calm Bible stories | '.config('app.name'),
            'description' => 'Adult membership and family resources for The Light of the World, The Gospel Animated. Plans in CAD and USD with a 7-day free trial.',
            'canonical' => $canonical,
        ]);
    }

    public function unavailable(): Response
    {
        return $this->renderInertiaWithSeo('Join/Unavailable', [
            'message' => 'Membership checkout is not available yet.',
        ], [
            'title' => 'Membership | '.config('app.name'),
            'robots' => 'noindex, nofollow',
        ]);
    }
}
