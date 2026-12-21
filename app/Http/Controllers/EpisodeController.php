<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Services\Seo\JsonLdBuilder;

class EpisodeController extends Controller
{
    public function index()
    {
        $mapEpisode = fn (Episode $episode) => [
            'slug' => $episode->slug,
            'title' => $episode->title,
            'summary' => $episode->summary,
            'videoType' => $episode->video_type,
            'bibleReference' => $episode->bible_reference,
            'verseText' => $episode->verse_text,
            'ageRange' => $episode->age_range,
            'youtubeId' => $episode->youtube_id,
            'durationSeconds' => $episode->duration_seconds,
            'parentQuestions' => $episode->parent_questions ?? [],
            'thumbnailUrl' => $episode->thumbnailUrl(),
            'publishedAt' => $episode->published_at?->toIso8601String(),
            'seriesTitle' => $episode->series?->title,
            'storyUrl' => $episode->story && $episode->series
                ? route('stories.show', ['book' => $episode->series->slug, 'slug' => $episode->story->slug], false)
                : null,
        ];

        $episodes = Episode::query()
            ->published()
            ->longForm()
            ->with(['series', 'story'])
            ->orderByDesc('published_at')
            ->get()
            ->map($mapEpisode);

        $shorts = Episode::query()
            ->published()
            ->where('video_type', 'short')
            ->with(['series', 'story'])
            ->orderByDesc('published_at')
            ->limit(36)
            ->get()
            ->map($mapEpisode);

        return $this->renderInertiaWithSeo('Episodes/Index', [
            'episodes' => $episodes,
            'shorts' => $shorts,
        ], [
            'title' => 'Bible Story Episodes | '.config('app.name'),
            'description' => 'Watch calm NIrV Bible animations for kids ages 3 to 8. Episode index for families and Sunday School teachers.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/episodes',
        ]);
    }

    public function show(string $slug, JsonLdBuilder $jsonLdBuilder)
    {
        $episode = Episode::query()
            ->published()
            ->where('slug', $slug)
            ->with(['series', 'story'])
            ->firstOrFail();

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/episodes/'.$episode->slug;
        $thumbnail = $jsonLdBuilder->absoluteThumbnailUrl($episode);

        return $this->renderInertiaWithSeo('Episodes/Show', [
            'episode' => [
                'slug' => $episode->slug,
                'title' => $episode->title,
                'summary' => $episode->summary,
                'bibleReference' => $episode->bible_reference,
                'verseText' => $episode->verse_text,
                'ageRange' => $episode->age_range,
                'parentQuestions' => $episode->parent_questions ?? [],
                'youtubeId' => $episode->youtube_id,
                'videoType' => $episode->video_type,
                'thumbnailUrl' => $episode->thumbnailUrl(),
                'publishedAt' => $episode->published_at?->toIso8601String(),
                'series' => $episode->series ? [
                    'slug' => $episode->series->slug,
                    'title' => $episode->series->title,
                ] : null,
                'story' => $episode->story ? [
                    'slug' => $episode->story->slug,
                    'seriesSlug' => $episode->series?->slug,
                ] : null,
            ],
        ], [
            'title' => ($episode->seo_title ?: $episode->title).' | '.config('app.name'),
            'description' => $episode->seo_description ?: ($episode->summary ?? config('app.description')),
            'canonical' => $canonical,
            'og' => [
                'title' => $episode->seo_title ?: $episode->title,
                'description' => $episode->seo_description ?: ($episode->summary ?? ''),
                'image' => $thumbnail,
                'url' => $canonical,
                'type' => 'video.other',
            ],
            'json_ld' => [
                $jsonLdBuilder->organization(),
                $jsonLdBuilder->videoObject($episode),
            ],
        ]);
    }
}
