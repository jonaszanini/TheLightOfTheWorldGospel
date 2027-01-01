<?php

namespace App\Http\Controllers;

use App\Services\Billing\StripeBillingConfig;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AccountController extends Controller
{
    public function show(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('Account/Show', [
            'subscriptionActive' => $user->hasActiveMembership(),
            'subscriptionName' => $user->subscriptions()->first()?->stripe_price,
            'billingPortalAvailable' => StripeBillingConfig::checkoutIsConfigured(),
            'canManageBilling' => $user->hasStripeId() && StripeBillingConfig::checkoutIsConfigured(),
        ]);
    }
}
