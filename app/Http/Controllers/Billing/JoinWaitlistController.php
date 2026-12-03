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
        ], [
            'consent.accepted' => 'Please confirm you are an adult and agree to receive the free pack by email.',
        ]);

        $consentText = (string) config('membership.waitlist.consent_text');

        $subscriber = NewsletterSubscriber::query()->updateOrCreate(
            ['email' => $validated['email']],
            [
                'adult_confirmed_at' => now(),
                'consent_text' => $consentText,
                'consented_at' => now(),
                'source' => 'join_waitlist',
                'ip_hash' => $request->ip() !== null ? hash('sha256', $request->ip()) : null,
                'unsubscribed_at' => null,
            ]
        );

        $slug = (string) config('membership.waitlist.lead_magnet_slug');
        $leadMagnet = LeadMagnet::query()->where('slug', $slug)->where('status', 'published')->first();

        if ($leadMagnet !== null) {
            Notification::route('mail', $subscriber->email)
                ->notify(new FreeColoringPackNotification($leadMagnet, $subscriber));
        }

        return back()->with('status', 'waitlist-pack-sent');
    }
}
