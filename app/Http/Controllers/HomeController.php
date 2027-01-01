<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Services\Seo\JsonLdBuilder;
use App\Services\Site\SeasonalHomeHero;
use App\Support\I18n;

class HomeController extends Controller
{
    public function __invoke(JsonLdBuilder $jsonLdBuilder, SeasonalHomeHero $seasonalHomeHero)
    {
        $allEpisodes = Episode::query()
            ->published()
            ->longForm()
            ->with(['series', 'story'])
            ->orderByDesc('published_at')
            ->get()
            ->map(fn (Episode $episode) => $this->episodeCard($episode));

        $latestEpisodes = $allEpisodes->take(3)->values();

        $shorts = Episode::query()
            ->published()
            ->where('video_type', 'short')
            ->with(['series', 'story'])
            ->orderByDesc('published_at')
            ->limit(8)
            ->get()
            ->map(fn (Episode $episode) => $this->episodeCard($episode));

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/';

        $hero = $seasonalHomeHero->resolve();

        return $this->renderInertiaWithSeo('Home', [
            'youtubeChannelUrl' => (string) config('site.youtube_channel_url'),
            'latestEpisodes' => $latestEpisodes,
            'episodes' => $allEpisodes,
            'shorts' => $shorts,
            'hero' => $hero,
        ], [
            'title' => I18n::t('web.seo.home_title'),
            'description' => I18n::t('web.seo.home_description'),
            'canonical' => $canonical,
            'og' => [
                'title' => I18n::t('web.seo.home_og_title'),
                'description' => I18n::t('web.seo.home_og_description'),
                'image' => $seasonalHomeHero->ogImageUrl(),
                'url' => $canonical,
                'type' => 'website',
            ],
            'json_ld' => [
                $jsonLdBuilder->organization(),
                $jsonLdBuilder->website(),
            ],
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function episodeCard(Episode $episode): array
    {
        $storyUrl = $episode->story && $episode->series
            ? route('stories.show', ['book' => $episode->series->slug, 'slug' => $episode->story->slug], false)
            : null;

        return [
            'slug' => $episode->slug,
            'title' => $episode->translated('title'),
            'summary' => $episode->translated('summary'),
            'bibleReference' => $episode->translated('bible_reference'),
            'verseText' => $episode->translated('verse_text'),
            'ageRange' => $episode->translated('age_range'),
            'youtubeId' => $episode->youtube_id,
            'durationSeconds' => $episode->duration_seconds,
            'parentQuestions' => $episode->translated('parent_questions') ?? [],
            'thumbnailUrl' => $episode->thumbnailUrl(),
            'videoType' => $episode->video_type,
            'seriesTitle' => $episode->series?->translated('title'),
            'storyUrl' => $storyUrl,
        ];
    }
}
