<?php

use App\Models\Episode;
use App\Models\Series;
use App\Models\Story;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('Sprint2');

it('serves sitemap, rss, and robots with production canonical urls', function () {
    $series = Series::query()->create([
        'slug' => 'luke',
        'title' => 'Luke',
        'testament' => 'new',
        'sort' => 3,
    ]);

    Episode::factory()->published()->create([
        'slug' => 'luke-episode',
        'title' => 'Luke Episode',
        'video_type' => 'episode',
        'series_id' => $series->id,
    ]);

    Episode::factory()->published()->short()->create([
        'slug' => 'luke-short',
        'title' => 'Luke Short',
        'series_id' => $series->id,
    ]);

    Story::query()->create([
        'series_id' => $series->id,
        'slug' => 'luke-story',
        'title' => 'Luke Story',
        'bible_reference' => 'Luke 1:39-56',
        'body' => 'Story body',
        'status' => 'published',
        'published_at' => now()->subDay(),
    ]);

    $sitemap = $this->get('/sitemap.xml');
    $sitemap->assertSuccessful();
    $sitemap->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
    $sitemap->assertSee('https://thelightoftheworldgospel.com/episodes/luke-episode', false);
    $sitemap->assertSee('https://thelightoftheworldgospel.com/stories/luke/luke-story', false);

    $rss = $this->get('/rss.xml');
    $rss->assertSuccessful();
    $rss->assertSee('Luke Episode', false);
    $rss->assertDontSee('Luke Short', false);

    $robots = $this->get('/robots.txt');
    $robots->assertSuccessful();
    $robots->assertSee('Sitemap: https://thelightoftheworldgospel.com/sitemap.xml', false);
});
