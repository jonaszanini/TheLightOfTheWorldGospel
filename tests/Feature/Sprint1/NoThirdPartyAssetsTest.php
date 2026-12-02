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
];

it('does not load third party font or tracker hosts in initial html', function (string $path) use ($blockedHosts) {
    $html = $this->get($path)->assertSuccessful()->getContent();

    foreach ($blockedHosts as $host) {
        expect($html)->not->toContain($host);
    }
})->with(['/', '/privacy', '/contact']);
