<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Laravel\Cashier\Http\Controllers\WebhookController;
use Stripe\Exception\SignatureVerificationException;
use Stripe\Webhook;
use Symfony\Component\HttpFoundation\Response;
use UnexpectedValueException;

class StripeWebhookController extends Controller
{
    public function __invoke(Request $request, WebhookController $cashier): Response
    {
        $secret = (string) config('cashier.webhook.secret', '');

        if ($secret === '') {
            abort(403, 'Webhook secret is not configured.');
        }

        try {
            Webhook::constructEvent(
                $request->getContent(),
                (string) $request->header('Stripe-Signature', ''),
                $secret,
            );
        } catch (UnexpectedValueException|SignatureVerificationException) {
            abort(400);
        }

        return $cashier->handleWebhook($request);
    }
}
