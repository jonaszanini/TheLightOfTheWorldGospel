<?php

use App\Models\NewsletterSubscriber;
use App\Models\User;
use App\Services\Security\AdultGate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class)->group('sprint5');

it('shows waitlist on join when subscriptions are not live', function () {
    config(['membership.subscriptions_live' => false]);

    $this->get(route('join.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Join/Show')
            ->where('subscriptionsLive', false)
            ->where('checkoutEnabled', false)
            ->where('pricing.monthlyUsd', 600)
            ->where('pricing.yearlyUsd', 5000)
            ->has('pricing'));
});

it('blocks checkout when subscriptions are not live', function () {
    config([
        'membership.subscriptions_live' => false,
        'cashier.key' => 'pk_test',
        'cashier.secret' => 'sk_test',
        'billing.prices.monthly.cad' => 'price_m',
        'billing.prices.yearly.cad' => 'price_y',
    ]);

    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('join.checkout'), ['interval' => 'monthly', 'currency' => 'cad'])
        ->assertRedirect(route('join.show'));
});

it('stores waitlist email behind the parental gate with optional marketing consent', function () {
    Notification::fake();

    config(['membership.subscriptions_live' => false]);

    $this->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('join.waitlist'), [
            'email' => 'waitlist@example.com',
            'consent' => true,
            'marketing_consent' => true,
        ])
        ->assertRedirect(route('join.show'));

    $this->assertDatabaseHas('newsletter_subscribers', [
        'email' => 'waitlist@example.com',
        'source' => 'join_waitlist',
    ]);

    expect(NewsletterSubscriber::query()->where('email', 'waitlist@example.com')->first()?->marketing_consent_at)
        ->not->toBeNull();

    Notification::assertNothingSent();
});
