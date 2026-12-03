<?php

use App\Models\Episode;
use App\Models\Series;
use App\Models\Story;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class)->group('Sprint3');

it('hides draft episodes from public pages, sitemap, and rss', function () {
    $episode = Episode::factory()->create([
        'slug' => 'hidden-draft-episode',
        'status' => 'draft',
        'published_at' => null,
    ]);

    $this->get(route('episodes.show', $episode->slug))->assertNotFound();
    $this->get(route('episodes.index'))->assertOk()->assertDontSee($episode->title);

    $sitemap = $this->get(route('sitemap'))->assertOk()->getContent();
    expect($sitemap)->not->toContain('/episodes/'.$episode->slug);

    $rss = $this->get(route('rss'))->assertOk()->getContent();
    expect($rss)->not->toContain($episode->slug);
});

it('shows episodes after admin publish and hides after unpublish', function () {
    $admin = User::factory()->admin()->create();
    $episode = Episode::factory()->create([
        'slug' => 'publish-me-please',
        'title' => 'Publish Me Please',
        'status' => 'draft',
        'youtube_id' => 'dQw4w9WgXcQ',
    ]);

    $this->get(route('episodes.show', $episode->slug))->assertNotFound();

    $this->actingAs($admin)
        ->post(route('admin.episodes.publish', $episode))
        ->assertRedirect();

    $episode->refresh();
    expect($episode->status)->toBe('published')->and($episode->published_at)->not->toBeNull();

    $this->get(route('episodes.show', $episode->slug))->assertOk()->assertSee($episode->title);

    $this->get(route('sitemap'))->assertOk()->assertSee('/episodes/'.$episode->slug);
    $this->get(route('rss'))->assertOk()->assertSee($episode->slug);

    $this->actingAs($admin)
        ->post(route('admin.episodes.unpublish', $episode))
        ->assertRedirect();

    $this->get(route('episodes.show', $episode->slug))->assertNotFound();
});

it('hides draft stories on public pages and sitemap', function () {
    $series = Series::factory()->create(['slug' => 'genesis']);
    $story = Story::factory()->create([
        'series_id' => $series->id,
        'slug' => 'hidden-story',
        'status' => 'draft',
    ]);

    $this->get(route('stories.show', [$series->slug, $story->slug]))->assertNotFound();

    $sitemap = $this->get(route('sitemap'))->assertOk()->getContent();
    expect($sitemap)->not->toContain('/stories/'.$series->slug.'/'.$story->slug);
});

it('renders draft preview for admins with noindex', function () {
    $admin = User::factory()->admin()->create();
    $episode = Episode::factory()->create([
        'slug' => 'preview-draft',
        'title' => 'Preview Draft Title',
        'status' => 'draft',
    ]);

    $this->actingAs($admin)
        ->get(route('admin.preview.episodes', $episode))
        ->assertOk()
        ->assertSee('Draft preview')
        ->assertSee('Preview Draft Title');
});

it('never publishes from youtube import', function () {
    Http::fake([
        'i.ytimg.com/*' => Http::response('thumb', 200),
    ]);

    $fixture = base_path('tests/fixtures/youtube-rss-sample.xml');

    $this->artisan('lotw:import-youtube-feed', ['--fixture' => $fixture])->assertSuccessful();

    foreach (Episode::query()->whereIn('youtube_id', ['RSSFIXTURE01', 'RSSHORT0001'])->get() as $episode) {
        expect($episode->status)->toBe('draft');
    }
});

it('admin preview is not reachable by guests', function () {
    $episode = Episode::factory()->create(['status' => 'draft']);

    $this->get(route('admin.preview.episodes', $episode))->assertRedirect(route('admin.login'));
});
