<?php

use App\Models\User;
use App\Services\Security\AdultGate;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint5');

it('blocks non subscribers from the members area', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->get(route('members.index'))
        ->assertRedirect(route('join.show'));
});

it('allows admins without a subscription to reach members', function () {
    $admin = adminUser();

    $this->actingAs($admin)
        ->get(route('members.index'))
        ->assertOk();
});

it('allows subscribed members to reach the members placeholder', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $user->subscriptions()->create([
        'type' => 'default',
        'stripe_id' => 'sub_test',
        'stripe_status' => 'active',
        'stripe_price' => 'price_test',
        'quantity' => 1,
    ]);

    $this->actingAs($user)
        ->get(route('members.index'))
        ->assertOk();
});
