<?php

use App\Models\User;
use App\Notifications\WelcomeMemberNotification;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class)->group('sprint5');

it('does not send mail outside notification fakes during tests', function () {
    Notification::fake();

    $user = User::factory()->create();

    $user->notify(new VerifyEmail);
    $user->notify(new ResetPassword('token'));

    Notification::assertSentTo($user, VerifyEmail::class);
    Notification::assertSentTo($user, ResetPassword::class);
    Notification::assertNotSentTo($user, WelcomeMemberNotification::class);
});
