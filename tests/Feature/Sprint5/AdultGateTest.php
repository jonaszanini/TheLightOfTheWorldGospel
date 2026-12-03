<?php

use App\Models\User;
use App\Services\Security\AdultGate;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint5');

it('redirects registration to the parental gate when the gate is not passed', function () {
    $this->get(route('register'))->assertRedirect(route('parents.show', ['redirect' => 'register']));
});

it('allows registration after the parental gate is passed', function () {
    $this->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->get(route('register'))
        ->assertOk();
});

it('redirects checkout to the parental gate when the gate is not passed', function () {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->post(route('join.checkout'), ['interval' => 'monthly', 'currency' => 'usd'])
        ->assertRedirect(route('parents.show', ['redirect' => 'join/checkout']));
});
