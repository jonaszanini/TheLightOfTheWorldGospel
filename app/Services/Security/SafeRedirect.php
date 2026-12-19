<?php

namespace App\Services\Security;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;

class SafeRedirect
{
    public static function isSafeInternalPath(?string $path): bool
    {
        if (! is_string($path) || $path === '') {
            return false;
        }

        if (str_contains($path, '\\') || str_contains($path, '..')) {
            return false;
        }

        if (str_starts_with($path, '//') || str_starts_with(ltrim($path, '/'), '//')) {
            return false;
        }

        return preg_match('/^\/?[A-Za-z0-9\/_\-.?=&%]*$/', $path) === 1;
    }

    public static function redirectToPath(?string $path): string
    {
        if (! self::isSafeInternalPath($path)) {
            return route('home');
        }

        return '/'.ltrim($path, '/');
    }

    public static function isSameApplicationUrl(string $url): bool
    {
        if (! str_contains($url, '://')) {
            return self::isSafeInternalPath($url);
        }

        $appUrl = parse_url((string) config('app.url'));
        $parsed = parse_url($url);

        if (! is_array($parsed) || ! is_array($appUrl)) {
            return false;
        }

        $appHost = strtolower((string) ($appUrl['host'] ?? ''));
        $targetHost = strtolower((string) ($parsed['host'] ?? ''));

        if ($appHost === '' || ! hash_equals($appHost, $targetHost)) {
            return false;
        }

        $path = $parsed['path'] ?? '/';
        if (isset($parsed['query'])) {
            $path .= '?'.$parsed['query'];
        }

        return self::isSafeInternalPath($path);
    }

    public static function safePrevious(Request $request): ?string
    {
        $previous = $request->headers->get('referer');

        if (! is_string($previous) || $previous === '') {
            return null;
        }

        if (! self::isSameApplicationUrl($previous)) {
            return null;
        }

        return $previous;
    }

    public static function intendedUrlAfterGate(Request $request): string
    {
        if ($request->isMethod('GET')) {
            $full = $request->fullUrl();

            return self::isSameApplicationUrl($full) ? $full : route('home');
        }

        return match (true) {
            $request->is('register') => route('register'),
            $request->is('join/waitlist') => route('join.show'),
            $request->is('join/checkout') => route('join.show'),
            $request->is('heart-peace-k4r/newsletter') => route('heart-peace-k4r.show'),
            default => self::safePrevious($request) ?? route('home'),
        };
    }

    public static function gateQueryRedirect(Request $request): ?string
    {
        if (! $request->isMethod('GET')) {
            return null;
        }

        $path = $request->path();

        return self::isSafeInternalPath($path) ? $path : null;
    }

    public static function pullIntendedUrl(Request $request): ?string
    {
        $intended = $request->session()->pull('url.intended');

        if (! is_string($intended) || $intended === '') {
            return null;
        }

        if (self::isSameApplicationUrl($intended)) {
            return $intended;
        }

        return null;
    }

    public static function signedUnsubscribeUrl(string $email): string
    {
        return URL::temporarySignedRoute(
            'waitlist.unsubscribe',
            now()->addDays(30),
            ['email' => $email],
        );
    }
}
