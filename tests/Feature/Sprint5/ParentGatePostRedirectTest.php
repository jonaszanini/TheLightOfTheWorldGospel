<?php

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('sprint5');

it('sends post waitlist through the gate to join show not the post route', function () {
    config(['membership.subscriptions_live' => false]);

    $this->post(route('join.waitlist'), [
        'email' => 'adult@example.com',
        'consent' => true,
    ])->assertRedirect(route('parents.show'));

    $intended = session('url.intended');

    expect($intended)->toBe(route('join.show'));
});
