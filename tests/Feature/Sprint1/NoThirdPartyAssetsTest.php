<?php

uses()->group('sprint1');

$blockedHosts = [
    'fonts.googleapis.com',
    'fonts.gstatic.com',
    'fonts.bunny.net',
    'use.typekit.net',
    'googletagmanager.com',
    'google-analytics.com',
    'connect.facebook.net',
    'cdn.tailwindcss.com',
    'unpkg.com',
];

it('does not load third party font or tracker hosts in initial html', function (string $path) use ($blockedHosts) {
    $html = $this->get($path)->assertSuccessful()->getContent();

    foreach ($blockedHosts as $host) {
        expect($html)->not->toContain($host);
    }
})->with(['/', '/privacy', '/contact']);

it('does not reference blocked hosts in the built css bundle when present', function () use ($blockedHosts) {
    $manifestPath = public_path('build/manifest.json');

    if (! is_file($manifestPath)) {
        $this->markTestSkipped('Front-end build manifest is not present. Run npm run build.');
    }

    $manifest = json_decode((string) file_get_contents($manifestPath), true, 512, JSON_THROW_ON_ERROR);
    $cssFiles = $manifest['resources/js/app.jsx']['css'] ?? null;

    expect($cssFiles)->not->toBeNull();
    expect($cssFiles)->not->toBeEmpty();

    foreach ($cssFiles as $cssEntry) {
        $cssPath = public_path('build/'.$cssEntry);
        expect(is_file($cssPath))->toBeTrue();

        $css = (string) file_get_contents($cssPath);

        foreach ($blockedHosts as $host) {
            expect($css)->not->toContain($host);
        }
    }
});
