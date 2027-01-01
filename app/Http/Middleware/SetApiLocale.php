<?php

namespace App\Http\Middleware;

use App\Support\I18n;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetApiLocale
{
    /**
     * Resolve and apply the active API locale statelessly (no cookies, no sessions).
     *
     * Priority:
     * 1. Optional `?lang=` query parameter (normalized via I18n::normalize)
     * 2. `Accept-Language` header (weighted q-values, prefix matching)
     * 3. Default `'en'`
     */
    public function handle(Request $request, Closure $next): Response
    {
        app()->setLocale($this->resolveLocale($request));

        return $next($request);
    }

    private function resolveLocale(Request $request): string
    {
        $queryLang = $request->query('lang');
        if (is_string($queryLang) && trim($queryLang) !== '') {
            return I18n::normalize($queryLang);
        }

        $acceptLanguage = $request->headers->get('Accept-Language');
        if (is_string($acceptLanguage) && trim($acceptLanguage) !== '') {
            return $this->parseAcceptLanguage($acceptLanguage);
        }

        return I18n::DEFAULT_LOCALE;
    }

    private function parseAcceptLanguage(string $header): string
    {
        /** @var list<array{tag: string, quality: float, order: int}> $candidates */
        $candidates = [];

        foreach (explode(',', $header) as $index => $part) {
            $segments = array_map('trim', explode(';', trim($part)));
            $tag = $segments[0] ?? '';

            if ($tag === '') {
                continue;
            }

            $quality = 1.0;
            $valid = true;

            for ($i = 1, $count = count($segments); $i < $count; $i++) {
                $param = $segments[$i];
                if ($param === '') {
                    continue;
                }

                if (preg_match('/^q\s*=\s*(.+)$/i', $param, $matches) === 1) {
                    $rawQuality = trim($matches[1]);
                    if (! is_numeric($rawQuality)) {
                        $valid = false;
                        break;
                    }

                    $parsedQuality = (float) $rawQuality;
                    if ($parsedQuality < 0.0 || $parsedQuality > 1.0) {
                        $valid = false;
                        break;
                    }

                    $quality = $parsedQuality;
                    break;
                }
            }

            if (! $valid || $quality <= 0.0) {
                continue;
            }

            $candidates[] = [
                'tag' => $tag,
                'quality' => $quality,
                'order' => $index,
            ];
        }

        usort($candidates, static function (array $a, array $b): int {
            if ($a['quality'] !== $b['quality']) {
                return $b['quality'] <=> $a['quality'];
            }

            return $a['order'] <=> $b['order'];
        });

        foreach ($candidates as $candidate) {
            $matched = $this->matchAcceptedTag($candidate['tag']);
            if ($matched !== null) {
                return $matched;
            }
        }

        return I18n::DEFAULT_LOCALE;
    }

    private function matchAcceptedTag(string $tag): ?string
    {
        $clean = strtolower(str_replace('_', '-', trim($tag)));

        if ($clean === '' || $clean === '*') {
            return null;
        }

        if ($clean === 'pt' || str_starts_with($clean, 'pt-')) {
            return 'pt-BR';
        }

        if ($clean === 'es' || str_starts_with($clean, 'es-')) {
            return 'es';
        }

        if ($clean === 'en' || str_starts_with($clean, 'en-')) {
            return 'en';
        }

        return null;
    }
}
