<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Support\Facades\View;
use Inertia\Inertia;
use Inertia\Response;

trait RendersInertiaWithSeo
{
    /**
     * @param  array<string, mixed>  $props
     * @param  array<string, string|null|array<string, mixed>|list<array<string, mixed>>>  $seo
     */
    protected function renderInertiaWithSeo(string $component, array $props = [], array $seo = []): Response
    {
        $canonical = $seo['canonical'] ?? url()->current();
        $title = $seo['title'] ?? config('app.name');
        $description = $seo['description'] ?? (string) config('app.description');

        $defaultOgImage = asset('images/og-default.png');

        $og = array_merge([
            'title' => $title,
            'description' => $description,
            'image' => $defaultOgImage,
            'url' => $canonical,
            'type' => 'website',
        ], is_array($seo['og'] ?? null) ? $seo['og'] : []);

        if (empty($og['image'])) {
            $og['image'] = $defaultOgImage;
        }

        $jsonLd = $seo['json_ld'] ?? [];

        $seo = array_merge([
            'title' => $title,
            'description' => $description,
            'canonical' => $canonical,
            'robots' => 'index, follow',
            'og' => $og,
            'twitter' => [
                'card' => 'summary_large_image',
                'title' => $og['title'] ?? $title,
                'description' => $og['description'] ?? $description,
                'image' => $og['image'] ?? null,
            ],
            'json_ld' => is_array($jsonLd) ? $jsonLd : [],
        ], $seo);

        View::share('seo', $seo);

        return Inertia::render($component, $props);
    }
}
