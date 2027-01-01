<?php

use App\Support\I18n;
use Illuminate\Support\Arr;

/**
 * Extract `{placeholder}` tokens from a string sorted alphabetically.
 *
 * @return list<string>
 */
function extractPlaceholders(string $value): array
{
    preg_match_all('/\{([a-zA-Z0-9_]+)\}/', $value, $matches);
    $tokens = $matches[1] ?? [];
    sort($tokens);

    return array_values(array_unique($tokens));
}

/**
 * Extract Laravel `:placeholder` tokens from a string sorted alphabetically.
 *
 * @return list<string>
 */
function extractPhpPlaceholders(string $value): array
{
    preg_match_all('/(?<!:):([a-zA-Z][a-zA-Z0-9_]*)/', $value, $matches);
    $tokens = $matches[1] ?? [];
    sort($tokens);

    return array_values(array_unique($tokens));
}

/**
 * Flatten a nested PHP language array into dot-notated keys.
 *
 * @param  array<string, mixed>  $items
 * @return array<string, mixed>
 */
function flattenPhpLang(array $items, string $prefix = ''): array
{
    $flat = [];
    foreach ($items as $key => $value) {
        $fullKey = $prefix === '' ? (string) $key : "{$prefix}.{$key}";
        if (is_array($value)) {
            $flat += flattenPhpLang($value, $fullKey);
        } else {
            $flat[$fullKey] = $value;
        }
    }

    return $flat;
}

it('maintains 100% key parity, non-empty values, and matching placeholders across all domain JSON files', function () {
    $locales = I18n::SUPPORTED_LOCALES;
    $domains = I18n::DOMAINS;

    foreach ($domains as $domain) {
        $basePath = lang_path("en/{$domain}.json");
        expect(is_file($basePath))->toBeTrue("Missing base dictionary: {$basePath}");

        $baseData = json_decode((string) file_get_contents($basePath), true);
        expect(is_array($baseData))->toBeTrue("Invalid JSON in {$basePath}");

        $baseFlat = Arr::dot($baseData);
        $baseKeys = array_keys($baseFlat);
        sort($baseKeys);

        foreach ($locales as $locale) {
            $path = lang_path("{$locale}/{$domain}.json");
            expect(is_file($path))->toBeTrue("Missing locale dictionary: {$path}");

            $data = json_decode((string) file_get_contents($path), true);
            expect(is_array($data))->toBeTrue("Invalid JSON in {$path}");

            $flat = Arr::dot($data);
            $keys = array_keys($flat);
            sort($keys);

            expect($keys)->toBe($baseKeys, "Key mismatch in {$locale}/{$domain}.json");

            foreach ($baseFlat as $key => $baseValue) {
                $val = $flat[$key] ?? null;
                expect($val)->toBeString("Non-string value at {$locale}/{$domain}.{$key}");
                expect(trim($val))->not->toBe('', "Empty value at {$locale}/{$domain}.{$key}");
                expect(extractPlaceholders($val))
                    ->toBe(extractPlaceholders((string) $baseValue), "Placeholder mismatch at {$locale}/{$domain}.{$key}");
            }
        }
    }
});

it('normalizes locale strings safely and falls back to English for invalid values', function () {
    expect(I18n::normalize('en'))->toBe('en');
    expect(I18n::normalize('en-CA'))->toBe('en');
    expect(I18n::normalize('pt'))->toBe('pt-BR');
    expect(I18n::normalize('pt_br'))->toBe('pt-BR');
    expect(I18n::normalize('pt-PT'))->toBe('pt-BR');
    expect(I18n::normalize('es'))->toBe('es');
    expect(I18n::normalize('es-419'))->toBe('es');
    expect(I18n::normalize('fr-FR'))->toBe('en');
    expect(I18n::normalize('<script>'))->toBe('en');
    expect(I18n::normalize(null))->toBe('en');
    expect(I18n::t('common.language.current', ['language' => 'Español'], 'es'))->toBe('Idioma actual: Español');
    expect(I18n::t('common.brand.tagline', [], 'pt-BR'))->toBe('THE GOSPEL ANIMATED');
    expect(I18n::t('common.glossary.gallery_short', [], 'pt-BR'))->toBe('Galeria');
    expect(I18n::t('common.glossary.gallery_short', [], 'es'))->toBe('Galería');
});

it('switches locale via POST /locale, sets SameSite=Lax cookie, and ignores invalid values without error', function () {
    $response = $this->from('/play')->post(route('locale.update'), [
        'locale' => 'pt-BR',
    ]);

    $response->assertRedirect('/play');
    $cookie = collect($response->headers->getCookies())->first(fn ($c) => $c->getName() === I18n::COOKIE_NAME);
    expect($cookie)->not->toBeNull();
    expect($cookie->getValue())->toBe('pt-BR');
    expect(strtolower((string) $cookie->getSameSite()))->toBe('lax');

    $esResponse = $this->from('/')->post(route('locale.update'), [
        'locale' => 'es',
    ]);
    $esResponse->assertRedirect('/');
    $esCookie = collect($esResponse->headers->getCookies())->first(fn ($c) => $c->getName() === I18n::COOKIE_NAME);
    expect($esCookie?->getValue())->toBe('es');

    $invalidResponse = $this->from('/')->post(route('locale.update'), [
        'locale' => 'klingon',
    ]);
    $invalidResponse->assertRedirect('/');
    $invalidCookie = collect($invalidResponse->headers->getCookies())->first(fn ($c) => $c->getName() === I18n::COOKIE_NAME);
    expect($invalidCookie?->getValue())->toBe('en');
});

it('applies ?lang= query param, persists cookie, renders html lang, and keeps key public routes HTTP 200', function () {
    $response = $this->get('/?lang=pt-BR');
    $response->assertOk();
    $response->assertSee('<html lang="pt-BR"', false);
    $cookie = collect($response->headers->getCookies())->first(fn ($c) => $c->getName() === I18n::COOKIE_NAME);
    expect($cookie?->getValue())->toBe('pt-BR');
    expect(strtolower((string) $cookie?->getSameSite()))->toBe('lax');

    $invalid = $this->get('/?lang=xx-invalid');
    $invalid->assertOk();
    $invalid->assertSee('<html lang="en"', false);

    foreach (['en', 'pt-BR', 'es'] as $locale) {
        foreach (['/', '/play', '/privacy', '/terms', '/account/delete'] as $url) {
            $res = $this->withUnencryptedCookie(I18n::COOKIE_NAME, $locale)->get($url);
            $res->assertOk();
            $res->assertSee("<html lang=\"{$locale}\"", false);
        }

        $notFound = $this->withUnencryptedCookie(I18n::COOKIE_NAME, $locale)->get('/this-page-does-not-exist');
        $notFound->assertNotFound();
        $notFound->assertSee("<html lang=\"{$locale}\"", false);
    }
});

it('maintains 100% key parity, non-empty values, and matching :placeholder tokens across all PHP lang files', function () {
    $locales = I18n::SUPPORTED_LOCALES;
    $domains = ['auth', 'passwords', 'pagination', 'validation'];

    foreach ($domains as $domain) {
        $basePath = lang_path("en/{$domain}.php");
        expect(is_file($basePath))->toBeTrue("Missing base PHP lang file: {$basePath}");

        $baseData = require $basePath;
        expect(is_array($baseData))->toBeTrue("Invalid PHP lang array in {$basePath}");

        $baseFlat = flattenPhpLang($baseData);
        $baseKeys = array_keys($baseFlat);
        sort($baseKeys);

        foreach ($locales as $locale) {
            $path = lang_path("{$locale}/{$domain}.php");
            expect(is_file($path))->toBeTrue("Missing PHP lang file: {$path}");

            $data = require $path;
            expect(is_array($data))->toBeTrue("Invalid PHP lang array in {$path}");

            $flat = flattenPhpLang($data);
            $keys = array_keys($flat);
            sort($keys);

            expect($keys)->toBe($baseKeys, "Key mismatch in {$locale}/{$domain}.php");

            foreach ($baseFlat as $key => $baseValue) {
                $val = $flat[$key] ?? null;
                expect($val)->toBeString("Non-string value at {$locale}/{$domain}.{$key}");
                expect(trim($val))->not->toBe('', "Empty value at {$locale}/{$domain}.{$key}");
                expect(extractPhpPlaceholders($val))
                    ->toBe(extractPhpPlaceholders((string) $baseValue), "Placeholder mismatch at {$locale}/{$domain}.{$key}");
            }
        }
    }
});

it('renders localized 404 content from lotw_locale cookie and strips NIrV outside English', function () {
    foreach (['pt-BR', 'es'] as $locale) {
        $res = $this->withUnencryptedCookie(I18n::COOKIE_NAME, $locale)->get('/this-page-does-not-exist-404');
        $res->assertNotFound();
        $res->assertSee("<html lang=\"{$locale}\"", false);
        $res->assertSee(I18n::t('legal.errors.404.heading', [], $locale));
        $res->assertSee(I18n::t('legal.errors.back_home', [], $locale));
        $res->assertSee(I18n::t('legal.errors.back_play', [], $locale));
    }

    expect(I18n::stripEnglishBibleAttribution('Luke 2:7 (NIrV)', 'en'))->toBe('Luke 2:7 (NIrV)');
    expect(I18n::stripEnglishBibleAttribution('Luke 2:7 (NIrV)', 'pt-BR'))->toBe('Luke 2:7');
    expect(I18n::stripEnglishBibleAttribution('Luke 2:7 (NIrV)', 'es'))->toBe('Luke 2:7');
    expect(I18n::stripEnglishBibleAttribution('Psalm 23 — NIrV Biblica', 'pt-BR'))->toBe('Psalm 23');
});
