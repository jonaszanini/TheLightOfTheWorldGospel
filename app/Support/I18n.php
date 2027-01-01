<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Arr;

class I18n
{
    /**
     * @var list<string>
     */
    public const SUPPORTED_LOCALES = ['en', 'pt-BR', 'es'];

    public const DEFAULT_LOCALE = 'en';

    public const COOKIE_NAME = 'lotw_locale';

    /**
     * 1 year in minutes (first-party functional preference cookie).
     */
    public const COOKIE_MINUTES = 525600;

    /**
     * @var list<string>
     */
    public const DOMAINS = [
        'common',
        'home',
        'play',
        'adventures',
        'web',
        'auth',
        'legal',
        'app',
    ];

    /**
     * @var array<string, array<string, mixed>>
     */
    private static array $cache = [];

    /**
     * Normalize any user-supplied locale tag to a strictly allowlisted locale.
     */
    public static function normalize(?string $locale): string
    {
        if ($locale === null) {
            return self::DEFAULT_LOCALE;
        }

        $clean = strtolower(str_replace('_', '-', trim($locale)));

        if ($clean === '') {
            return self::DEFAULT_LOCALE;
        }

        if ($clean === 'pt' || $clean === 'pt-br' || str_starts_with($clean, 'pt-')) {
            return 'pt-BR';
        }

        if ($clean === 'es' || str_starts_with($clean, 'es-')) {
            return 'es';
        }

        if ($clean === 'en' || str_starts_with($clean, 'en-')) {
            return 'en';
        }

        return self::DEFAULT_LOCALE;
    }

    public static function isSupported(?string $locale): bool
    {
        if ($locale === null) {
            return false;
        }

        return in_array($locale, self::SUPPORTED_LOCALES, true);
    }

    /**
     * Resolve the active locale from a request (useful in error views where
     * route middleware may not have executed).
     */
    public static function resolveFromRequest(?Request $request = null): string
    {
        $req = $request ?? (app()->bound('request') ? app('request') : null);

        if ($req instanceof Request) {
            $queryLang = $req->query('lang');
            if (is_string($queryLang) && trim($queryLang) !== '') {
                return self::normalize($queryLang);
            }

            $cookieLang = $req->cookie(self::COOKIE_NAME);
            if (is_string($cookieLang) && trim($cookieLang) !== '') {
                return self::normalize($cookieLang);
            }

            $rawCookie = $_COOKIE[self::COOKIE_NAME] ?? null;
            if (is_string($rawCookie) && trim($rawCookie) !== '') {
                return self::normalize($rawCookie);
            }

            if ($req->hasSession()) {
                $sessionLang = $req->session()->get(self::COOKIE_NAME);
                if (is_string($sessionLang) && trim($sessionLang) !== '') {
                    return self::normalize($sessionLang);
                }
            }
        }

        return self::normalize(app()->getLocale());
    }

    /**
     * Strip English-only NIrV / Biblica attributions whenever locale is not `en`.
     */
    public static function stripEnglishBibleAttribution(?string $text, ?string $locale = null): ?string
    {
        if ($text === null || self::normalize($locale ?? app()->getLocale()) === self::DEFAULT_LOCALE) {
            return $text;
        }

        $cleaned = preg_replace('/\s*\(\s*NIrV\s*\)/iu', '', $text) ?? $text;
        $cleaned = preg_replace('/\s*[—–-]\s*NIrV\b/iu', '', $cleaned) ?? $cleaned;
        $cleaned = preg_replace('/\bNIrV\b/iu', '', $cleaned) ?? $cleaned;
        $cleaned = preg_replace('/\bBiblica\b/iu', '', $cleaned) ?? $cleaned;
        $cleaned = preg_replace('/\s{2,}/u', ' ', $cleaned) ?? $cleaned;

        return trim($cleaned, " \t\n\r\0\x0B·•–—-");
    }

    /**
     * Metadata for Language Switcher UI across web and mobile.
     *
     * @return list<array{code: string, short: string, native: string}>
     */
    public static function supportedLocalesMeta(): array
    {
        return [
            ['code' => 'en', 'short' => 'EN', 'native' => 'English'],
            ['code' => 'pt-BR', 'short' => 'PT', 'native' => 'Português (Brasil)'],
            ['code' => 'es', 'short' => 'ES', 'native' => 'Español'],
        ];
    }

    /**
     * Clear in-memory dictionary cache (useful in tests).
     */
    public static function clearCache(): void
    {
        self::$cache = [];
    }

    /**
     * Load modular domain JSON dictionaries merged over English fallback.
     *
     * @param  list<string>|null  $domains
     * @return array<string, mixed>
     */
    public static function messages(?string $locale = null, ?array $domains = null): array
    {
        $resolvedLocale = self::normalize($locale ?? app()->getLocale());
        $targetDomains = $domains ?? self::DOMAINS;
        sort($targetDomains);
        $cacheKey = $resolvedLocale.'|'.implode(',', $targetDomains);

        if (isset(self::$cache[$cacheKey])) {
            return self::$cache[$cacheKey];
        }

        $merged = [];

        foreach ($targetDomains as $domain) {
            $fallback = self::readDomainFile(self::DEFAULT_LOCALE, $domain);
            if ($resolvedLocale === self::DEFAULT_LOCALE) {
                $merged[$domain] = $fallback;
            } else {
                $localized = self::readDomainFile($resolvedLocale, $domain);
                $merged[$domain] = array_replace_recursive($fallback, $localized);
            }
        }

        self::$cache[$cacheKey] = $merged;

        return $merged;
    }

    /**
     * Translate a dot-notation key with `{placeholder}` interpolation and `en` fallback.
     *
     * @param  array<string, scalar>  $params
     */
    public static function t(string $key, array $params = [], ?string $locale = null): string
    {
        $messages = self::messages($locale);
        $value = Arr::get($messages, $key);

        if (! is_string($value) || $value === '') {
            $fallbackMessages = self::messages(self::DEFAULT_LOCALE);
            $value = Arr::get($fallbackMessages, $key);
        }

        if (! is_string($value)) {
            return $key;
        }

        if ($params === []) {
            return $value;
        }

        $replacements = [];
        foreach ($params as $paramKey => $paramValue) {
            $replacements['{'.$paramKey.'}'] = (string) $paramValue;
        }

        return strtr($value, $replacements);
    }

    /**
     * @return array<string, mixed>
     */
    private static function readDomainFile(string $locale, string $domain): array
    {
        $path = lang_path($locale.'/'.$domain.'.json');

        if (! is_file($path)) {
            return [];
        }

        $raw = file_get_contents($path);
        if ($raw === false || trim($raw) === '') {
            return [];
        }

        $decoded = json_decode($raw, true);

        return is_array($decoded) ? $decoded : [];
    }
}
