<?php

use App\Models\Episode;
use App\Models\Series;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    Storage::fake('public');
});

it('redirects guests and blocks non-admins from the youtube manager', function () {
    $this->get(route('admin.youtube.index'))->assertRedirect(route('admin.login'));

    $member = User::factory()->create(['is_admin' => false]);
    $this->actingAs($member)->get(route('admin.youtube.index'))->assertForbidden();
});

it('renders the youtube channel manager for admins', function () {
    Episode::factory()->published()->create(['title' => 'Live Story', 'youtube_id' => 'LIVE1234567']);
    Episode::factory()->create(['title' => 'Draft Story', 'status' => 'draft', 'youtube_id' => 'DRFT1234567']);

    $this->actingAs(adminUser())
        ->get(route('admin.youtube.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Admin/Youtube/Index')
            ->where('stats.total', 2)
            ->where('stats.publishedEpisodes', 1)
            ->where('stats.drafts', 1)
            ->has('episodes.data', 2));
});

it('validates invalid youtube urls before importing', function () {
    $this->actingAs(adminUser())
        ->post(route('admin.youtube.import-url'), [
            'youtube_url' => 'https://example.com/not-a-youtube-video',
            'video_type' => 'auto',
            'publish_now' => false,
        ])
        ->assertSessionHasErrors('youtube_url');

    expect(Episode::query()->count())->toBe(0);
});

it('imports a youtube episode url and publishes immediately when requested', function () {
    Series::factory()->create(['slug' => 'luke', 'title' => 'Luke', 'testament' => 'new']);

    $playerJson = json_encode([
        'videoDetails' => [
            'title' => 'The Good Shepherd | Calm Bible Story for Kids',
            'shortDescription' => "A calm story about Jesus our shepherd.\n\nFull reference: Luke 15:1-7 (NIrV)\n\nFor parents\n1. Who finds the lost sheep?\nJesus.",
            'lengthSeconds' => '420',
        ],
        'microformat' => [
            'playerMicroformatRenderer' => [
                'publishDate' => '2026-12-21T08:00:00-08:00',
            ],
        ],
    ], JSON_THROW_ON_ERROR);

    Http::fake([
        'www.youtube.com/watch*' => Http::response("<html><script>var ytInitialPlayerResponse = {$playerJson};</script></html>", 200),
        'i.ytimg.com/*' => Http::response('fake-webp-bytes', 200),
    ]);

    $this->actingAs(adminUser())
        ->post(route('admin.youtube.import-url'), [
            'youtube_url' => 'https://www.youtube.com/watch?v=AbCdEf12345',
            'video_type' => 'auto',
            'publish_now' => true,
        ])
        ->assertRedirect(route('admin.youtube.index'));

    $episode = Episode::query()->where('youtube_id', 'AbCdEf12345')->first();

    expect($episode)->not->toBeNull()
        ->and($episode->title)->toBe('The Good Shepherd | Calm Bible Story for Kids')
        ->and($episode->video_type)->toBe('episode')
        ->and($episode->status)->toBe('published')
        ->and($episode->duration_seconds)->toBe(420)
        ->and($episode->bible_reference)->toBe('Luke 15:1-7')
        ->and($episode->published_public_at)->not->toBeNull()
        ->and($episode->thumbnail_path)->not->toBeNull();
});

it('auto-detects shorts urls as short videos and saves as draft when publish_now is false', function () {
    $playerJson = json_encode([
        'videoDetails' => [
            'title' => 'Little Lamp Discovery #shorts',
            'shortDescription' => 'A short calm clip. Luke 2:10 NIrV',
            'lengthSeconds' => '42',
        ],
    ], JSON_THROW_ON_ERROR);

    Http::fake([
        'www.youtube.com/watch*' => Http::response("<html><script>var ytInitialPlayerResponse = {$playerJson};</script></html>", 200),
        'i.ytimg.com/*' => Http::response('fake-webp-bytes', 200),
    ]);

    $this->actingAs(adminUser())
        ->post(route('admin.youtube.import-url'), [
            'youtube_url' => 'https://www.youtube.com/shorts/ShRtId12345',
            'video_type' => 'auto',
            'publish_now' => false,
        ])
        ->assertRedirect(route('admin.youtube.index'));

    $episode = Episode::query()->where('youtube_id', 'ShRtId12345')->first();

    expect($episode)->not->toBeNull()
        ->and($episode->video_type)->toBe('short')
        ->and($episode->status)->toBe('draft');
});

it('syncs the channel rss feed from the admin manager', function () {
    $xml = File::get(base_path('tests/fixtures/youtube-rss-sample.xml'));

    Http::fake([
        'www.youtube.com/feeds/videos.xml*' => Http::response($xml, 200),
        'i.ytimg.com/*' => Http::response('fake-webp-bytes', 200),
    ]);

    $this->actingAs(adminUser())
        ->post(route('admin.youtube.sync-feed'), ['publish_new' => true])
        ->assertRedirect();

    expect(Episode::query()->count())->toBeGreaterThan(0);
    expect(Episode::query()->where('status', 'published')->count())->toBe(Episode::query()->count());
});
