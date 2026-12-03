<?php

namespace App\Http\Controllers\Billing;

use App\Http\Controllers\Controller;
use App\Models\LeadMagnet;
use App\Models\NewsletterSubscriber;
use App\Notifications\FreeColoringPackNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

class JoinWaitlistController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255'],
            'consent' => ['accepted'],
            'marketing_consent' => ['sometimes', 'boolean'],
        ], [
            'consent.accepted' => 'Please confirm you are an adult and want the free coloring pack.',
        ]);

        $consentText = (string) config('membership.waitlist.consent_text');
        $marketingText = (string) config('membership.waitlist.marketing_consent_text');

        $payload = [
            'adult_confirmed_at' => now(),
            'consent_text' => $consentText,
            'consented_at' => now(),
            'source' => 'join_waitlist',
            'ip_hash' => $request->ip() !== null ? hash('sha256', $request->ip()) : null,
            'unsubscribed_at' => null,
        ];

        if (! empty($validated['marketing_consent'])) {
            $payload['marketing_consent_at'] = now();
            $payload['marketing_consent_text'] = $marketingText;
        }

        $subscriber = NewsletterSubscriber::query()->updateOrCreate(
            ['email' => $validated['email']],
            $payload
        );

        $slug = (string) config('membership.waitlist.lead_magnet_slug');
        $leadMagnet = LeadMagnet::query()->where('slug', $slug)->where('status', 'published')->first();

        if ($leadMagnet !== null && $subscriber->unsubscribed_at === null) {
            Notification::route('mail', $subscriber->email)
                ->notify(new FreeColoringPackNotification($leadMagnet, $subscriber));
        }

        return redirect()->route('join.show')->with('status', 'waitlist-pack-sent');
    }
}
