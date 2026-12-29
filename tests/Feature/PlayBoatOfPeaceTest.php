<?php

it('renders the boat of peace game page with security headers and no third party hosts', function () {
    $response = $this->get('/play/boat-of-peace')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Play/BoatOfPeace'));

    $response->assertHeader('X-Frame-Options', 'DENY');
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
    $response->assertHeader('Content-Security-Policy');

    $html = $response->getContent();
    foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'cdn.tailwindcss.com', 'unpkg.com'] as $host) {
        expect($html)->not->toContain($host);
    }
});

it('redirects underscore alias to canonical boat of peace route', function () {
    $this->get('/play/boat_of_peace')->assertRedirect('/play/boat-of-peace');
});

it('ships all self-contained boat of peace game assets in public directory', function () {
    $files = [
        'levels.js',
        'audio.js',
        'engine.js',
        'renderer.js',
        'ui.js',
        'game.css',
    ];

    foreach ($files as $file) {
        $path = public_path('assets/games/boat-of-peace/'.$file);
        expect(is_file($path))->toBeTrue("Missing game asset: {$path}");

        $contents = (string) file_get_contents($path);
        foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'unpkg.com', 'cdn.tailwindcss.com'] as $host) {
            expect($contents)->not->toContain($host, "Blocked host {$host} found in {$file}");
        }
    }
});

it('ships the updated good shepherd cover image and narration audio', function () {
    $cover = public_path('assets/games/good-shepherd/cover.jpg');
    $intro = public_path('assets/games/good-shepherd/intro.mp3');

    expect(is_file($cover))->toBeTrue('Missing Good Shepherd cover.jpg')
        ->and(filesize($cover))->toBeGreaterThan(10000)
        ->and(is_file($intro))->toBeTrue('Missing Good Shepherd intro.mp3')
        ->and(filesize($intro))->toBeGreaterThan(10000);
});
