<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Services\Billing\StripeBillingConfig;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class BillingPortalController extends Controller
{
    public function __invoke(Request $request): RedirectResponse
    {
        if (! StripeBillingConfig::checkoutIsConfigured()) {
            return redirect()->route('join.unavailable');
        }

        $user = $request->user();

        return $user->redirectToBillingPortal(route('account.show'));
    }
}
