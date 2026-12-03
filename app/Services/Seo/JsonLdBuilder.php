<?php

namespace App\Services\Seo;

use App\Models\Episode;
use App\Models\Printable;

class JsonLdBuilder
{
    /**
     * @return array<string, mixed>
     */
    public function organization(): array
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');

        return [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => config('app.name'),
            'url' => $canonical,
            'logo' => $canonical.'/images/logo-square-1024.png',
            'sameAs' => array_values(array_filter([
                (string) config('site.youtube_channel_url'),
            ])),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function website(): array
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');

        return [
            '@context' => 'https://schema.org',
            '@type' => 'WebSite',
            'name' => config('app.name'),
            'url' => $canonical,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function videoObject(Episode $episode): array
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');
        $pageUrl = $canonical.'/episodes/'.$episode->slug;
        $thumbnailUrl = $this->absoluteThumbnailUrl($episode);

        $data = [
            '@context' => 'https://schema.org',
            '@type' => 'VideoObject',
            'name' => $episode->title,
            'description' => $episode->seo_description ?? $episode->summary ?? '',
            'thumbnailUrl' => $thumbnailUrl,
            'uploadDate' => $episode->published_at?->toIso8601String(),
            'url' => $pageUrl,
        ];

        if ($episode->youtube_id) {
            $data['embedUrl'] = 'https://www.youtube-nocookie.com/embed/'.$episode->youtube_id;
        }

        if ($episode->duration_seconds) {
            $data['duration'] = 'PT'.$episode->duration_seconds.'S';
        }

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    public function creativeWorkFromPrintable(Printable $printable, ?string $imageUrl = null): array
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');
        $pageUrl = $canonical.'/printables/'.$printable->slug;

        return [
            '@context' => 'https://schema.org',
            '@type' => 'CreativeWork',
            'name' => $printable->title,
            'description' => $printable->summary ?? $printable->description ?? '',
            'url' => $pageUrl,
            'datePublished' => $printable->published_at?->toIso8601String(),
            'image' => $imageUrl,
            'inLanguage' => 'en-US',
        ];
    }

    public function absoluteThumbnailUrl(Episode $episode): ?string
    {
        if ($episode->thumbnail_path === null || $episode->thumbnail_path === '') {
            return null;
        }

        $canonical = rtrim((string) config('site.canonical_url'), '/');

        $path = '/storage/'.ltrim($episode->thumbnail_path, '/');

        return $canonical.$path;
    }
}
