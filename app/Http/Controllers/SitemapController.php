<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Models\Printable;
use App\Models\Series;
use App\Models\Story;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');
        $urls = [
            ['loc' => $canonical.'/', 'lastmod' => null],
            ['loc' => $canonical.'/episodes', 'lastmod' => null],
            ['loc' => $canonical.'/privacy', 'lastmod' => null],
            ['loc' => $canonical.'/terms', 'lastmod' => null],
            ['loc' => $canonical.'/contact', 'lastmod' => null],
            ['loc' => $canonical.'/join', 'lastmod' => null],
            ['loc' => $canonical.'/printables', 'lastmod' => null],
            ['loc' => $canonical.'/bedtime-audio', 'lastmod' => null],
        ];

        foreach (Printable::query()->published()->orderBy('slug')->cursor() as $printable) {
            $urls[] = [
                'loc' => $canonical.'/printables/'.$printable->slug,
                'lastmod' => $printable->updated_at?->toAtomString(),
            ];
        }

        foreach (Episode::query()->published()->orderBy('slug')->cursor() as $episode) {
            $urls[] = [
                'loc' => $canonical.'/episodes/'.$episode->slug,
                'lastmod' => $episode->updated_at?->toAtomString(),
            ];
        }

        foreach (Series::query()->orderBy('sort')->cursor() as $series) {
            $urls[] = [
                'loc' => $canonical.'/stories/'.$series->slug,
                'lastmod' => $series->updated_at?->toAtomString(),
            ];
        }

        foreach (Story::query()->published()->with('series')->orderBy('slug')->cursor() as $story) {
            if ($story->series === null) {
                continue;
            }

            $urls[] = [
                'loc' => $canonical.'/stories/'.$story->series->slug.'/'.$story->slug,
                'lastmod' => $story->updated_at?->toAtomString(),
            ];
        }

        return response()
            ->view('sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml; charset=UTF-8');
    }
}
