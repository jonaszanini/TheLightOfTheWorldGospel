<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Services\Seo\JsonLdBuilder;
use App\Services\Site\SeasonalHomeHero;

class HomeController extends Controller
{
    public function __invoke(JsonLdBuilder $jsonLdBuilder, SeasonalHomeHero $seasonalHomeHero)
    {
        $latestEpisodes = Episode::query()
            ->published()
            ->longForm()
            ->orderByDesc('published_at')
            ->limit(3)
            ->get()
            ->map(fn (Episode $episode) => $this->episodeCard($episode));

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/';

        $hero = $seasonalHomeHero->resolve();

        return $this->renderInertiaWithSeo('Home', [
            'youtubeChannelUrl' => (string) config('site.youtube_channel_url'),
            'latestEpisodes' => $latestEpisodes,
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
        return [
            'slug' => $episode->slug,
            'title' => $episode->title,
            'summary' => $episode->summary,
            'bibleReference' => $episode->bible_reference,
            'ageRange' => $episode->age_range,
            'thumbnailUrl' => $episode->thumbnailUrl(),
        ];
    }
}
