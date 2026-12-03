<?php

use App\Services\Security\AdultGate;
use Illuminate\Support\Facades\Hash;

uses()->group('sprint5');

it('does not redirect to protocol relative paths after the parental gate', function () {
    $this->withSession([
        AdultGate::SESSION_CHALLENGE => [
            'id' => 'test',
            'answer_hash' => Hash::make('47'),
        ],
    ])->post(route('parents.store'), [
        'answer' => '47',
        'redirect' => '/\\evil.com',
    ])->assertRedirect(route('home'));
});
