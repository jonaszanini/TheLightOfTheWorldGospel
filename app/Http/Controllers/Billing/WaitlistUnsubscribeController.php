<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WaitlistUnsubscribeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        if (! $request->hasValidSignature()) {
            abort(403);
        }

        $email = strtolower((string) $request->query('email'));

        if ($email === '') {
            abort(404);
        }

        NewsletterSubscriber::query()
            ->where('email', $email)
            ->update(['unsubscribed_at' => now()]);

        return Inertia::render('Join/Unsubscribed', [
            'email' => $email,
        ]);
    }
}
