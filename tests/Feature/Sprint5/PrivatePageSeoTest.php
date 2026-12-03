<?php

use App\Services\Security\AdultGate;

uses()->group('sprint5');

it('sends noindex headers on auth routes', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertHeader('X-Robots-Tag', 'noindex, nofollow');
});

it('allows the join sales page to be indexed', function () {
    $response = $this->get(route('join.show'));

    $response->assertOk();
    expect($response->headers->get('X-Robots-Tag'))->not->toBe('noindex, nofollow');
});

it('exposes account routes when sprint 5 auth is enabled', function () {
    $this->get(route('login'))->assertOk();
    $this->withSession([AdultGate::SESSION_PASSED_AT => now()->toIso8601String()])
        ->get(route('register'))
        ->assertOk();
});
