<?php

use Illuminate\Support\Facades\File;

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
})->with(['/', '/privacy', '/contact', '/episodes']);

it('does not reference blocked hosts in front end source files', function () use ($blockedHosts) {
    $paths = [
        base_path('resources/views/app.blade.php'),
        base_path('resources/css/app.css'),
        base_path('tailwind.config.js'),
    ];

    foreach (File::allFiles(resource_path('js')) as $file) {
        if (in_array($file->getExtension(), ['js', 'jsx', 'ts', 'tsx'], true)) {
            $paths[] = $file->getPathname();
        }
    }

    foreach ($paths as $path) {
        expect(is_file($path))->toBeTrue("Missing source file: {$path}");
        $contents = (string) file_get_contents($path);

        foreach ($blockedHosts as $host) {
            expect($contents)->not->toContain($host, "Blocked host {$host} found in {$path}");
        }
    }
});

it('does not reference blocked hosts in the built css bundle when a build is present', function () use ($blockedHosts) {
    $manifestPath = public_path('build/manifest.json');

    if (! is_file($manifestPath)) {
        expect(true)->toBeTrue();

        return;
    }

    $manifest = json_decode((string) file_get_contents($manifestPath), true, 512, JSON_THROW_ON_ERROR);
    $cssFiles = $manifest['resources/js/app.jsx']['css'] ?? [];

    foreach ($cssFiles as $cssEntry) {
        $cssPath = public_path('build/'.$cssEntry);
        expect(is_file($cssPath))->toBeTrue();

        $css = (string) file_get_contents($cssPath);

        foreach ($blockedHosts as $host) {
            expect($css)->not->toContain($host);
        }
    }
});
