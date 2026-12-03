<?php

use App\Services\Security\SafeRedirect;

uses()->group('sprint5');

it('rejects open redirect paths', function (string $path) {
    expect(SafeRedirect::isSafeInternalPath($path))->toBeFalse();
})->with([
    '/\\evil.com',
    '\\\\evil.com',
    '//evil.com',
    'https://evil.com',
    '/register/../../../etc',
]);

it('accepts safe internal paths', function () {
    expect(SafeRedirect::isSafeInternalPath('/register'))->toBeTrue()
        ->and(SafeRedirect::isSafeInternalPath('join/waitlist'))->toBeTrue();
});

it('redirects unsafe paths to home', function () {
    expect(SafeRedirect::redirectToPath('/\\evil.com'))->toBe(route('home'));
});
