<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

/** Minimal 1×1 JPEG for GD processing in tests. */
function tinyJpegBytes(): string
{
    return base64_decode(
        '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=',
        true,
    ) ?: '';
}

it('downloads and stores a thumbnail for shorts missing one', function () {
    Storage::fake('public');

    Http::fake([
        'i.ytimg.com/vi/SHORTVID01/oar2.jpg' => Http::response(tinyJpegBytes(), 200),
        'i.ytimg.com/vi/SHORTVID01/*' => Http::response('', 404),
    ]);

    Episode::factory()->published()->short()->create([
        'youtube_id' => 'SHORTVID01',
        'slug' => 'test-short-one',
        'thumbnail_path' => null,
    ]);

    $this->artisan('shorts:fetch-thumbnails')
        ->assertSuccessful();

    $episode = Episode::query()->where('youtube_id', 'SHORTVID01')->firstOrFail();

    expect($episode->thumbnail_path)->not->toBeNull()
        ->and($episode->thumbnail_path)->toStartWith('thumbnails/shorts/')
        ->and(Storage::disk('public')->exists((string) $episode->thumbnail_path))->toBeTrue();
});

it('refetches legacy horizontal jpgs for shorts into thumbnails/shorts', function () {
    Storage::fake('public');
    Storage::disk('public')->put('thumbnails/LEGACY0001.jpg', 'legacy-landscape');

    Http::fake([
        'i.ytimg.com/vi/LEGACY0001/oar2.jpg' => Http::response(tinyJpegBytes(), 200),
        'i.ytimg.com/vi/LEGACY0001/*' => Http::response('', 404),
    ]);

    Episode::factory()->published()->short()->create([
        'youtube_id' => 'LEGACY0001',
        'slug' => 'legacy-short',
        'thumbnail_path' => 'thumbnails/LEGACY0001.jpg',
    ]);

    $this->artisan('shorts:fetch-thumbnails')
        ->assertSuccessful();

    $episode = Episode::query()->where('youtube_id', 'LEGACY0001')->firstOrFail();

    expect($episode->thumbnail_path)->toStartWith('thumbnails/shorts/')
        ->and(Storage::disk('public')->exists((string) $episode->thumbnail_path))->toBeTrue();
});

it('skips shorts that already have a stored thumbnail', function () {
    Storage::fake('public');
    Storage::disk('public')->put('thumbnails/shorts/SHORTVID02.webp', 'already');

    Http::fake();

    Episode::factory()->published()->short()->create([
        'youtube_id' => 'SHORTVID02',
        'slug' => 'test-short-two',
        'thumbnail_path' => 'thumbnails/shorts/SHORTVID02.webp',
    ]);

    $this->artisan('shorts:fetch-thumbnails')
        ->expectsOutputToContain('skipped: 1')
        ->assertSuccessful();

    Http::assertNothingSent();
});
