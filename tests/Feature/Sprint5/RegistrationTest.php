<?php

use App\Models\User;
use App\Notifications\WelcomeMemberNotification;
use App\Services\Security\AdultGate;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class)->group('sprint5');

it('requires the adult acknowledgement checkbox on registration', function () {
    Notification::fake();

    $this->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('register'), [
            'name' => 'Parent Pat',
            'email' => 'parent@example.com',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
            'country' => 'US',
            'adult_acknowledgement' => false,
        ])
        ->assertSessionHasErrors('adult_acknowledgement');

    Notification::assertNothingSent();
});

it('creates an adult account and sends verification email only', function () {
    Notification::fake();

    $this->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->post(route('register'), [
            'name' => 'Parent Pat',
            'email' => 'parent@example.com',
            'password' => 'Password1!',
            'password_confirmation' => 'Password1!',
            'country' => 'CA',
            'adult_acknowledgement' => true,
        ])
        ->assertRedirect(route('verification.notice'));

    $user = User::query()->where('email', 'parent@example.com')->first();
    expect($user)->not->toBeNull()
        ->and($user->adult_confirmed_at)->not->toBeNull()
        ->and($user->country)->toBe('CA');

    Notification::assertSentTo($user, VerifyEmail::class);
    Notification::assertNotSentTo($user, WelcomeMemberNotification::class);
});
