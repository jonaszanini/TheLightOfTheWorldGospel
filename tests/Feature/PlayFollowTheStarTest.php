<?php

it('renders the follow the star game page with security headers and no third party hosts', function () {
    $response = $this->get('/play/follow-the-star')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Play/FollowTheStar'));

    $response->assertHeader('X-Frame-Options', 'DENY');
    $response->assertHeader('X-Content-Type-Options', 'nosniff');
    $response->assertHeader('Content-Security-Policy');

    $html = $response->getContent();
    foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'cdn.tailwindcss.com', 'unpkg.com'] as $host) {
        expect($html)->not->toContain($host);
    }
});

it('redirects underscore alias to canonical follow the star route', function () {
    $this->get('/play/follow_the_star')->assertRedirect('/play/follow-the-star');
});

it('ships all self-contained follow the star game assets in public directory', function () {
    $files = [
        'levels.js',
        'audio.js',
        'engine.js',
        'renderer.js',
        'ui.js',
        'game.css',
    ];

    foreach ($files as $file) {
        $path = public_path('assets/games/follow-the-star/'.$file);
        expect(is_file($path))->toBeTrue("Missing game asset: {$path}");

        $contents = (string) file_get_contents($path);
        foreach (['fonts.googleapis.com', 'googletagmanager.com', 'google-analytics.com', 'unpkg.com', 'cdn.tailwindcss.com'] as $host) {
            expect($contents)->not->toContain($host, "Blocked host {$host} found in {$file}");
        }
    }
});

it('keeps the play hub returning success', function () {
    $this->get('/play')
        ->assertSuccessful()
        ->assertInertia(fn ($page) => $page->component('Play/Index'));
});
