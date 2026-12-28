<?php

it('renders the play and learn hub page with security headers and no third party hosts', function () {
    $response = $this->get('/play')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Play/Index'));

    $response->assertHeader('X-Frame-Options', 'DENY');
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
    $response->assertHeader('Content-Security-Policy');

    $html = $response->getContent();
    foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'cdn.tailwindcss.com', 'unpkg.com'] as $host) {
        expect($html)->not->toContain($host);
    }
});

it('renders the good shepherd game page with security headers and no third party hosts', function () {
    $response = $this->get('/play/good-shepherd')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Play/GoodShepherd'));

    $response->assertHeader('X-Frame-Options', 'DENY');
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
    $response->assertHeader('Content-Security-Policy');

    $html = $response->getContent();
    foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'cdn.tailwindcss.com', 'unpkg.com'] as $host) {
        expect($html)->not->toContain($host);
    }
});

it('redirects underscore alias to canonical good shepherd route', function () {
    $this->get('/play/good_shepherd')->assertRedirect('/play/good-shepherd');
});

it('ships all self-contained good shepherd game assets in public directory', function () {
    $files = [
        'levels.js',
        'audio.js',
        'engine.js',
        'renderer.js',
        'minimap.js',
        'ui.js',
        'game.css',
    ];

    foreach ($files as $file) {
        $path = public_path('assets/games/good-shepherd/'.$file);
        expect(is_file($path))->toBeTrue("Missing game asset: {$path}");

        $contents = (string) file_get_contents($path);
        foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'unpkg.com', 'cdn.tailwindcss.com'] as $host) {
            expect($contents)->not->toContain($host, "Blocked host {$host} found in {$file}");
        }
    }
});
