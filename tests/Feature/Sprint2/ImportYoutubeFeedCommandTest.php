<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class)->group('Sprint2');

it('imports episodes from a fixture rss file as drafts', function () {
    Http::fake([
        'i.ytimg.com/*' => Http::response('fake-image-bytes', 200),
    ]);

    $fixture = base_path('tests/fixtures/youtube-rss-sample.xml');

    $this->artisan('lotw:import-youtube-feed', ['--fixture' => $fixture])
        ->assertSuccessful();

    $long = Episode::query()->where('youtube_id', 'RSSFIXTURE01')->first();
    $short = Episode::query()->where('youtube_id', 'RSSHORT0001')->first();

    expect($long)->not->toBeNull()
        ->and($long->status)->toBe('draft')
        ->and($long->video_type)->toBe('episode')
        ->and($long->bible_reference)->toBe('Genesis 1:1-2:3')
        ->and($short)->not->toBeNull()
        ->and($short->video_type)->toBe('short');
});

it('keeps existing status when re-importing the same youtube id', function () {
    Http::fake();

    $fixture = base_path('tests/fixtures/youtube-rss-sample.xml');

    Episode::factory()->published()->create([
        'youtube_id' => 'RSSFIXTURE01',
        'slug' => 'already-published',
        'title' => 'Existing title',
    ]);

    $this->artisan('lotw:import-youtube-feed', ['--fixture' => $fixture])
        ->assertSuccessful();

    $episode = Episode::query()->where('youtube_id', 'RSSFIXTURE01')->first();

    expect($episode?->status)->toBe('published')
        ->and($episode?->slug)->toBe('already-published');
});
