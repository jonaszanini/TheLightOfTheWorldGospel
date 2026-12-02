<?php

uses()->group('sprint1');

it('disallows private and auth paths in robots.txt', function () {
    $content = file_get_contents(public_path('robots.txt'));

    expect($content)->toContain('Disallow: /login')
        ->and($content)->toContain('Disallow: /register')
        ->and($content)->toContain('Disallow: /dashboard')
        ->and($content)->toContain('Disallow: /admin')
        ->and($content)->toContain('Disallow: /members')
        ->and($content)->toContain('Disallow: /api');
});
