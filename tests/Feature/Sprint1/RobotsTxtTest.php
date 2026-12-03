<?php

uses()->group('sprint1');

it('disallows private and auth paths in robots.txt', function () {
    $content = $this->get(route('robots'))->getContent();

    expect($content)->toContain('Disallow: /login')
        ->and($content)->toContain('Disallow: /register')
        ->and($content)->toContain('Disallow: /account')
        ->and($content)->not->toContain('Disallow: /join')
        ->and($content)->toContain('Disallow: /parents')
        ->and($content)->toContain('Disallow: /admin')
        ->and($content)->toContain('Disallow: /members')
        ->and($content)->toContain('Disallow: /stripe')
        ->and($content)->toContain('Disallow: /api');
});
