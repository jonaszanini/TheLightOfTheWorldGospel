<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Services\Seo\JsonLdBuilder;
use App\Support\I18n;

class EpisodeController extends Controller
{
    public function index()
    {
        $mapEpisode = fn (Episode $episode) => [
            'slug' => $episode->slug,
            'title' => $episode->translated('title'),
            'summary' => $episode->translated('summary'),
            'videoType' => $episode->video_type,
            'bibleReference' => $episode->translated('bible_reference'),
            'verseText' => $episode->translated('verse_text'),
            'ageRange' => $episode->translated('age_range'),
            'youtubeId' => $episode->youtube_id,
            'durationSeconds' => $episode->duration_seconds,
            'parentQuestions' => $episode->translated('parent_questions') ?? [],
            'thumbnailUrl' => $episode->thumbnailUrl(),
            'publishedAt' => $episode->published_at?->toIso8601String(),
            'seriesTitle' => $episode->series?->translated('title'),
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
            'title' => I18n::t('web.seo.episodes_index_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.episodes_index_description'),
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
        $title = $episode->translated('title');
        $summary = $episode->translated('summary');
        $seoTitle = $episode->translated('seo_title');
        $seoDescription = $episode->translated('seo_description');

        return $this->renderInertiaWithSeo('Episodes/Show', [
            'episode' => [
                'slug' => $episode->slug,
                'title' => $title,
                'summary' => $summary,
                'bibleReference' => $episode->translated('bible_reference'),
                'verseText' => $episode->translated('verse_text'),
                'ageRange' => $episode->translated('age_range'),
                'parentQuestions' => $episode->translated('parent_questions') ?? [],
                'youtubeId' => $episode->youtube_id,
                'videoType' => $episode->video_type,
                'thumbnailUrl' => $episode->thumbnailUrl(),
                'publishedAt' => $episode->published_at?->toIso8601String(),
                'series' => $episode->series ? [
                    'slug' => $episode->series->slug,
                    'title' => $episode->series->translated('title'),
                ] : null,
                'story' => $episode->story ? [
                    'slug' => $episode->story->slug,
                    'seriesSlug' => $episode->series?->slug,
                ] : null,
            ],
        ], [
            'title' => ($seoTitle ?: $title).' | '.config('app.name'),
            'description' => $seoDescription ?: ($summary ?? config('app.description')),
            'canonical' => $canonical,
            'og' => [
                'title' => $seoTitle ?: $title,
                'description' => $seoDescription ?: ($summary ?? ''),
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
