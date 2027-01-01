<?php

uses()->group('sprint1');

it('returns 200 for public sprint 1 pages', function (string $path) {
    $response = $this->get($path);

    $response->assertSuccessful();
    $response->assertSee('<title inertia>', false);
})->with([
    'home' => '/',
    'privacy' => '/privacy',
    'terms' => '/terms',
    'contact' => '/contact',
]);

it('renders unique meta descriptions in html', function () {
    $home = $this->get('/');
    $privacy = $this->get('/privacy');

    $home->assertSee('meta name="description"', false);
    $privacy->assertSee('COPPA', false);
    expect($home->getContent())->not->toBe($privacy->getContent());
});
