<?php

namespace App\Http\Controllers;

use App\Models\Series;
use App\Models\Story;
use App\Support\I18n;

class StoryController extends Controller
{
    public function index(string $book)
    {
        $series = Series::query()->where('slug', $book)->firstOrFail();

        $stories = Story::query()
            ->published()
            ->where('series_id', $series->id)
            ->orderBy('published_at')
            ->get()
            ->map(fn (Story $story) => [
                'slug' => $story->slug,
                'title' => $story->translated('title'),
                'bibleReference' => $story->translated('bible_reference'),
                'publishedAt' => $story->published_at?->toIso8601String(),
            ]);

        $seriesTitle = $series->translated('title');
        $seriesDescription = $series->translated('description');
        $canonical = rtrim((string) config('site.canonical_url'), '/').'/stories/'.$series->slug;

        return $this->renderInertiaWithSeo('Stories/Index', [
            'series' => [
                'slug' => $series->slug,
                'title' => $seriesTitle,
                'testament' => $series->testament,
                'description' => $seriesDescription,
            ],
            'stories' => $stories,
        ], [
            'title' => I18n::t('web.seo.stories_index_title', [
                'series' => $seriesTitle,
                'app' => config('app.name'),
            ]),
            'description' => $seriesDescription ?? I18n::t('web.seo.stories_index_description', [
                'series' => $seriesTitle,
            ]),
            'canonical' => $canonical,
        ]);
    }

    public function show(string $book, string $slug)
    {
        $series = Series::query()->where('slug', $book)->firstOrFail();

        $story = Story::query()
            ->published()
            ->where('series_id', $series->id)
            ->where('slug', $slug)
            ->with('episode')
            ->firstOrFail();

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/stories/'.$series->slug.'/'.$story->slug;
        $storyTitle = $story->translated('title');
        $storyBody = (string) $story->translated('body');
        $seoTitle = $story->translated('seo_title');
        $seoDescription = $story->translated('seo_description');

        return $this->renderInertiaWithSeo('Stories/Show', [
            'series' => [
                'slug' => $series->slug,
                'title' => $series->translated('title'),
            ],
            'story' => [
                'slug' => $story->slug,
                'title' => $storyTitle,
                'bibleReference' => $story->translated('bible_reference'),
                'verseText' => $story->translated('verse_text'),
                'body' => $storyBody,
                'episodeSlug' => $story->episode?->slug,
            ],
        ], [
            'title' => ($seoTitle ?: $storyTitle).' | '.config('app.name'),
            'description' => $seoDescription ?: mb_substr(strip_tags($storyBody), 0, 160),
            'canonical' => $canonical,
            'og' => [
                'title' => $seoTitle ?: $storyTitle,
                'description' => $seoDescription ?: mb_substr(strip_tags($storyBody), 0, 160),
                'url' => $canonical,
                'type' => 'article',
            ],
        ]);
    }
}
