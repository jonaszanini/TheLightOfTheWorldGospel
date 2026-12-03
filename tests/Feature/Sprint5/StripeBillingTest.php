<?php

use App\Models\User;
use App\Services\Billing\StripeBillingConfig;
use App\Services\Security\AdultGate;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint5');

it('refuses live stripe secret keys', function () {
    config(['cashier.secret' => 'sk_live_not_allowed']);

    expect(StripeBillingConfig::isLiveSecretForbidden())->toBeTrue();
});

it('can configure checkout with cad price ids only', function () {
    config([
        'cashier.key' => 'pk_test',
        'cashier.secret' => 'sk_test',
        'billing.prices.monthly.cad' => 'price_m',
        'billing.prices.yearly.cad' => 'price_y',
        'billing.prices.monthly.usd' => null,
        'billing.prices.yearly.usd' => null,
    ]);

    expect(StripeBillingConfig::checkoutIsConfigured())->toBeTrue()
        ->and(StripeBillingConfig::resolvePriceId('monthly', 'usd'))->toBe('price_m');
});

it('shows join pricing while checkout is not live', function () {
    config(['membership.subscriptions_live' => false]);

    $this->get(route('join.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Join/Show')
            ->where('checkoutEnabled', false)
            ->where('pricing.monthlyCad', 700)
            ->where('pricing.yearlyCad', 5900)
            ->where('pricing.monthlyUsd', 600)
            ->where('pricing.yearlyUsd', 5000)
            ->where('pricing.trialDays', 7));
});

it('includes usd display amounts on join when subscriptions are live', function () {
    config([
        'membership.subscriptions_live' => true,
        'cashier.key' => 'pk_test',
        'cashier.secret' => 'sk_test',
        'billing.prices.monthly.cad' => 'price_m',
        'billing.prices.yearly.cad' => 'price_y',
    ]);

    $this->get(route('join.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Join/Show')
            ->where('subscriptionsLive', true)
            ->where('checkoutEnabled', true)
            ->where('pricing.monthlyUsd', 600)
            ->where('pricing.yearlyUsd', 5000));
});

it('redirects checkout to join when billing is not enabled', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    config(['membership.subscriptions_live' => false]);

    $this->actingAs($user)
        ->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('join.checkout'), ['interval' => 'monthly', 'currency' => 'cad'])
        ->assertRedirect(route('join.show'));
});

it('rejects stripe webhooks with a bad signature', function () {
    config(['cashier.webhook.secret' => 'whsec_testsecret']);

    $this->postJson(route('cashier.webhook'), [], [
        'Stripe-Signature' => 't=1,v1=invalid',
    ])->assertClientError();
});

it('rejects stripe webhooks when the secret is not configured', function () {
    config(['cashier.webhook.secret' => '']);

    $this->postJson(route('cashier.webhook'), [])->assertForbidden();
});
