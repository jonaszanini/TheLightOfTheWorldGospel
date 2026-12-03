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

        if (! in_array($currency, ['cad', 'usd'], true)) {
            $currency = 'usd';
        }

        return Inertia::render('Join/Show', [
            'membershipOpensSoon' => ! StripeBillingConfig::checkoutIsConfigured(),
            'currency' => $currency,
            'country' => strtoupper((string) $country),
            'subscriptionActive' => $user?->subscribed() ?? false,
        ]);
    }

    public function unavailable(): Response
    {
        return Inertia::render('Join/Unavailable', [
            'message' => 'Membership opens soon. We are setting up billing in test mode.',
        ]);
    }
}
