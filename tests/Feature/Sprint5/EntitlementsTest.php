<?php

use App\Models\Printable;
use App\Models\Story;
use App\Models\User;
use App\Services\Billing\StripeBillingConfig;
use App\Services\Entitlements\Entitlements;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint5');

it('grants member and paid printables to active subscribers', function () {
    $user = User::factory()->create();
    $user->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_test',
        'stripe_status' => 'trialing',
        'stripe_price' => 'price_month',
        'quantity' => 1,
    ]);

    $memberPrintable = new Printable(['access' => 'member']);
    $paidPrintable = new Printable(['access' => 'paid']);

    $entitlements = Entitlements::for($user);

    expect($entitlements->hasActiveMembership())->toBeTrue()
        ->and($entitlements->canAccessPrintable($memberPrintable))->toBeTrue()
        ->and($entitlements->canAccessPrintable($paidPrintable))->toBeTrue()
        ->and($entitlements->canPurchasePaidPrintable($paidPrintable))->toBeFalse();
});

it('allows non subscribers to purchase paid printables only', function () {
    $user = User::factory()->create();
    $paidPrintable = new Printable(['access' => 'paid']);
    $entitlements = Entitlements::for($user);

    expect($entitlements->canPurchasePaidPrintable($paidPrintable))->toBeTrue()
        ->and($entitlements->canAccessPrintable($paidPrintable))->toBeFalse();
});

it('detects yearly perks from the yearly stripe price id', function () {
    config([
        'billing.prices.yearly.cad' => 'price_yearly_cad',
    ]);

    $user = User::factory()->create();
    $user->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_year',
        'stripe_status' => 'active',
        'stripe_price' => StripeBillingConfig::priceId('yearly', 'cad'),
        'quantity' => 1,
    ]);

    expect(Entitlements::for($user)->hasYearlyPerks())->toBeTrue();
});

it('allows demo game only for the configured demo story', function () {
    config([
        'membership.demo.story_slug' => 'joseph',
        'membership.demo.game' => 'hidden_objects',
    ]);

    $story = Story::factory()->make(['slug' => 'joseph']);
    $other = Story::factory()->make(['slug' => 'moses']);

    $guest = Entitlements::for(null);

    expect($guest->canPlayGame($story, 'hidden_objects'))->toBeTrue()
        ->and($guest->canPlayGame($other, 'hidden_objects'))->toBeFalse()
        ->and($guest->canPlayGame($story, 'quiz'))->toBeFalse();
});
