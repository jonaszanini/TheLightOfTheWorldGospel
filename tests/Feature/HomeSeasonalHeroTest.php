<?php

use Illuminate\Support\Carbon;

uses()->group('home-hero');

it('renders the hero prop on the home page', function () {
    Carbon::setTestNow(Carbon::parse('2026-12-10 12:00:00', 'America/Toronto'));

    $response = $this->get('/');

    $response->assertSuccessful();
    $response->assertInertia(fn ($page) => $page
        ->component('Home')
        ->has('hero')
        ->where('hero.key', 'christmas')
        ->where('hero.fallback', '/images/hero/christmas/hero-1600x1200.jpg')
    );

    Carbon::setTestNow();
});

it('uses the seasonal hero jpeg as og:image on the home page only', function () {
    Carbon::setTestNow(Carbon::parse('2026-07-01', 'America/Toronto'));

    $home = $this->get('/');
    $privacy = $this->get('/privacy');

    $home->assertSuccessful();
    expect($home->getContent())
        ->toContain('property="og:image"')
        ->toContain('/images/hero/storytime/hero-1600x1200.jpg');

    $privacy->assertSuccessful();
    expect($privacy->getContent())
        ->toContain('/images/og-default.jpg')
        ->not->toContain('/images/hero/storytime/');

    Carbon::setTestNow();
});

it('ships optimized hero image files for both themes', function () {
    $files = [
        'christmas/hero-1600x1200.webp',
        'christmas/hero-1200x900.webp',
        'christmas/hero-800x600.webp',
        'christmas/hero-1200x1200.webp',
        'christmas/hero-600x600.webp',
        'christmas/hero-1600x1200.jpg',
        'storytime/hero-1600x1200.webp',
        'storytime/hero-1200x900.webp',
        'storytime/hero-800x600.webp',
        'storytime/hero-1200x1200.webp',
        'storytime/hero-600x600.webp',
        'storytime/hero-1600x1200.jpg',
    ];

    foreach ($files as $relative) {
        expect(public_path('images/hero/'.$relative))->toBeReadableFile();
    }
});
