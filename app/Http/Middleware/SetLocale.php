<?php

namespace App\Http\Middleware;

use App\Support\I18n;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Resolve and apply the active site locale without altering URL paths.
     *
     * Priority:
     * 1. `?lang=` query parameter (normalized & allowlisted, persisted to functional cookie)
     * 2. `lotw_locale` first-party functional cookie
     * 3. Default `'en'`
     */
    public function handle(Request $request, Closure $next): Response
    {
        $cookieToSet = null;

        if ($request->query->has('lang')) {
            $locale = I18n::normalize((string) $request->query('lang'));
            $cookieToSet = $locale;
        } elseif ($request->cookies->has(I18n::COOKIE_NAME)) {
            $locale = I18n::normalize((string) $request->cookie(I18n::COOKIE_NAME));
        } else {
            $locale = I18n::DEFAULT_LOCALE;
        }

        app()->setLocale($locale);

        /** @var Response $response */
        $response = $next($request);

        if ($cookieToSet !== null) {
            $response->headers->setCookie(
                cookie(
                    name: I18n::COOKIE_NAME,
                    value: $cookieToSet,
                    minutes: I18n::COOKIE_MINUTES,
                    path: '/',
                    domain: null,
                    secure: $request->isSecure(),
                    httpOnly: false,
                    raw: false,
                    sameSite: 'lax',
                ),
            );
        }

        return $response;
    }
}
