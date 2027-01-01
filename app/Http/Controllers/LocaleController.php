<?php

namespace App\Http\Controllers;

use App\Support\I18n;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LocaleController extends Controller
{
    /**
     * Persist the family's chosen UI locale in a strictly functional cookie.
     */
    public function __invoke(Request $request): RedirectResponse
    {
        $raw = $request->input('locale');
        $locale = I18n::normalize(is_string($raw) ? $raw : null);

        app()->setLocale($locale);

        return redirect()
            ->back(fallback: route('home'))
            ->withCookie(
                cookie(
                    name: I18n::COOKIE_NAME,
                    value: $locale,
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
}
