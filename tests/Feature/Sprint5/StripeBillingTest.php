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

it('shows membership opens soon when stripe price ids are missing', function () {
    config([
        'cashier.key' => '',
        'cashier.secret' => '',
        'billing.prices.monthly.cad' => null,
    ]);

    $this->get(route('join.show'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->where('membershipOpensSoon', true));
});

it('returns a friendly page instead of 500 for checkout when billing is not configured', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    config(['cashier.key' => '']);

    $this->actingAs($user)
        ->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('join.checkout'), ['interval' => 'monthly', 'currency' => 'usd'])
        ->assertRedirect(route('join.unavailable'));
});

it('rejects stripe webhooks with a bad signature', function () {
    config(['cashier.webhook.secret' => 'whsec_testsecret']);

    $this->postJson(route('cashier.webhook'), [], [
        'Stripe-Signature' => 't=1,v1=invalid',
    ])->assertClientError();
});
