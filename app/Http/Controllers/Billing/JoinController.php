<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Concerns\RendersInertiaWithSeo;
use App\Http\Controllers\Controller;
use App\Services\Billing\StripeBillingConfig;
use App\Support\I18n;
use Illuminate\Http\Request;
use Inertia\Response;

class JoinController extends Controller
{
    use RendersInertiaWithSeo;

    public function show(Request $request): Response
    {
        $user = $request->user();
        $country = $user?->country ?? 'CA';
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
            'waitlistConsent' => I18n::t('web.join.waitlist_consent'),
            'marketingConsentText' => I18n::t('web.join.waitlist_marketing'),
            'status' => session('status'),
        ], [
            'title' => I18n::t('web.seo.join_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.join_description'),
            'canonical' => $canonical,
        ]);
    }

    public function unavailable(): Response
    {
        return $this->renderInertiaWithSeo('Join/Unavailable', [
            'message' => I18n::t('web.seo.join_unavailable_message'),
        ], [
            'title' => I18n::t('web.seo.join_unavailable_title', ['app' => config('app.name')]),
            'robots' => 'noindex, nofollow',
        ]);
    }
}
