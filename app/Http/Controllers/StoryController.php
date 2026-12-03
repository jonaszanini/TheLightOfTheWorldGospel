<?php

namespace App\Http\Controllers;

use App\Models\Series;
use App\Models\Story;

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
                'title' => $story->title,
                'bibleReference' => $story->bible_reference,
                'publishedAt' => $story->published_at?->toIso8601String(),
            ]);

        $canonical = rtrim((string) config('site.canonical_url'), '/').'/stories/'.$series->slug;

        return $this->renderInertiaWithSeo('Stories/Index', [
            'series' => [
                'slug' => $series->slug,
                'title' => $series->title,
                'testament' => $series->testament,
                'description' => $series->description,
            ],
            'stories' => $stories,
        ], [
            'title' => $series->title.' Bible Stories | '.config('app.name'),
            'description' => $series->description ?? 'Written NIrV Bible stories from '.$series->title.' for calm family reading.',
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

        return $this->renderInertiaWithSeo('Stories/Show', [
            'series' => [
                'slug' => $series->slug,
                'title' => $series->title,
            ],
            'story' => [
                'slug' => $story->slug,
                'title' => $story->title,
                'bibleReference' => $story->bible_reference,
                'verseText' => $story->verse_text,
                'body' => $story->body,
                'episodeSlug' => $story->episode?->slug,
            ],
        ], [
            'title' => ($story->seo_title ?: $story->title).' | '.config('app.name'),
            'description' => $story->seo_description ?: mb_substr(strip_tags($story->body), 0, 160),
            'canonical' => $canonical,
            'og' => [
                'title' => $story->seo_title ?: $story->title,
                'description' => $story->seo_description ?: mb_substr(strip_tags($story->body), 0, 160),
                'url' => $canonical,
                'type' => 'article',
            ],
        ]);
    }
}
