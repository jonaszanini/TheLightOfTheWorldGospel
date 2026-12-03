<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Services\Billing\StripeBillingConfig;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class CheckoutController extends Controller
{
    public function store(Request $request): RedirectResponse|Response
    {
        if (! StripeBillingConfig::checkoutIsConfigured()) {
            return redirect()->route('join.unavailable');
        }

        $validated = $request->validate([
            'interval' => ['required', Rule::in(['monthly', 'yearly'])],
            'currency' => ['required', Rule::in(['cad', 'usd'])],
        ]);

        $user = $request->user();
        $priceId = StripeBillingConfig::priceId($validated['interval'], $validated['currency']);

        if ($priceId === null) {
            return redirect()->route('join.unavailable');
        }

        return $user->newSubscription('default', $priceId)->checkout([
            'success_url' => route('account.show').'?billing=success',
            'cancel_url' => route('join.show', ['currency' => $validated['currency']]),
        ]);
    }
}
