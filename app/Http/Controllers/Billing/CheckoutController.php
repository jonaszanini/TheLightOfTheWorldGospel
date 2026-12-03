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
        if (! StripeBillingConfig::checkoutIsEnabled()) {
            return redirect()->route('join.show')->with('status', 'checkout-disabled');
        }

        $validated = $request->validate([
            'interval' => ['required', Rule::in(['monthly', 'yearly'])],
            'currency' => ['required', Rule::in(['cad', 'usd'])],
        ]);

        $user = $request->user();
        $priceId = StripeBillingConfig::resolvePriceId($validated['interval'], $validated['currency']);

        if ($priceId === null) {
            return redirect()->route('join.show')->with('status', 'checkout-unavailable');
        }

        $trialDays = (int) config('membership.trial_days', 0);

        $builder = $user->newSubscription('default', $priceId);

        if ($trialDays > 0) {
            $builder = $builder->trialDays($trialDays);
        }

        return $builder->checkout([
            'success_url' => route('account.show').'?billing=success',
            'cancel_url' => route('join.show', ['currency' => $validated['currency']]),
        ]);
    }
}
