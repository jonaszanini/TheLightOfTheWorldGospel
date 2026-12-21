<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Services\Seo\JsonLdBuilder;
use App\Services\Site\SeasonalHomeHero;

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
            'title' => 'The Light of the World, The Gospel Animated | Calm Bible Stories for Kids',
            'description' => 'Warm, calm 2D animated Bible stories for children ages 3 to 8. Made for US and Canadian parents, grandparents, homeschoolers, and Sunday School teachers.',
            'canonical' => $canonical,
            'og' => [
                'title' => 'The Light of the World, The Gospel Animated',
                'description' => 'Warm, calm 2D animated Bible stories for children ages 3 to 8.',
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
            'title' => $episode->title,
            'summary' => $episode->summary,
            'bibleReference' => $episode->bible_reference,
            'verseText' => $episode->verse_text,
            'ageRange' => $episode->age_range,
            'youtubeId' => $episode->youtube_id,
            'durationSeconds' => $episode->duration_seconds,
            'parentQuestions' => $episode->parent_questions ?? [],
            'thumbnailUrl' => $episode->thumbnailUrl(),
            'videoType' => $episode->video_type,
            'seriesTitle' => $episode->series?->title,
            'storyUrl' => $storyUrl,
        ];
    }
}
