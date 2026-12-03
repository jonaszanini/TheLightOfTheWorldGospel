<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('Sprint2');

it('lists only published episodes on the index', function () {
    Episode::factory()->published()->create(['title' => 'Published one', 'slug' => 'published-one']);
    Episode::factory()->create(['title' => 'Draft one', 'slug' => 'draft-one']);

    $response = $this->get('/episodes');

    $response->assertSuccessful();
    $response->assertSee('Published one', false);
    $response->assertDontSee('Draft one', false);
});

it('returns 404 for draft episode show', function () {
    Episode::factory()->create([
        'slug' => 'hidden-draft',
        'status' => 'draft',
    ]);

    $this->get('/episodes/hidden-draft')->assertNotFound();
});

it('shows a published episode page with nocookie embed context', function () {
    Episode::factory()->published()->create([
        'slug' => 'joseph-dream',
        'title' => 'Joseph Dream Episode',
        'youtube_id' => 'abc123XYZ01',
        'summary' => 'Joseph had a dream in the night.',
    ]);

    $response = $this->get('/episodes/joseph-dream');

    $response->assertSuccessful();
    $response->assertSee('Joseph Dream Episode', false);
    $response->assertSee('youtube-nocookie.com/embed/abc123XYZ01', false);
});
