<?php

uses()->group('Sprint2');

it('links self hosted favicons and web manifest without third party asset hosts', function (string $path) {
    $html = $this->get($path)->assertSuccessful()->getContent();

    expect($html)
        ->toContain('rel="icon"')
        ->toContain('favicon.ico')
        ->toContain('favicon-16x16.png')
        ->toContain('favicon-32x32.png')
        ->toContain('apple-touch-icon.png')
        ->toContain('site.webmanifest')
        ->toContain('name="theme-color"')
        ->toContain('#24375E')
        ->not->toContain('fonts.googleapis.com')
        ->not->toContain('googletagmanager.com');
})->with(['/', '/episodes', '/privacy']);

it('uses the default open graph image when a page has no custom image', function () {
    $html = $this->get('/privacy')->assertSuccessful()->getContent();

    expect($html)
        ->toContain('property="og:image"')
        ->toContain('images/og-default.png');
});
