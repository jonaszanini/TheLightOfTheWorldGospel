<?php

use App\Models\Episode;
use Database\Seeders\YoutubePublishedContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class)->group('Sprint2');

beforeEach(function (): void {
    Storage::fake('public');
});

it('seeds published channel videos from the static json list', function () {
    Http::fake([
        'i*.ytimg.com/*' => Http::response('jpg-bytes', 200),
        'i.ytimg.com/*' => Http::response('jpg-bytes', 200),
    ]);

    $this->seed(YoutubePublishedContentSeeder::class);

    expect(Episode::query()->count())->toBe(53)
        ->and(Episode::query()->where('status', 'published')->count())->toBe(53)
        ->and(Episode::query()->where('video_type', 'short')->count())->toBe(34)
        ->and(Episode::query()->where('video_type', 'episode')->count())->toBe(19)
        ->and(Episode::query()->where('video_type', 'episode')->whereNotNull('story_id')->count())
        ->toBeGreaterThan(0);
});

it('does not duplicate episodes or overwrite admin unpublished status when re-run', function () {
    Http::fake([
        'i*.ytimg.com/*' => Http::response('jpg-bytes', 200),
        'i.ytimg.com/*' => Http::response('jpg-bytes', 200),
    ]);

    $this->seed(YoutubePublishedContentSeeder::class);

    $sample = Episode::query()->where('video_type', 'episode')->firstOrFail();
    $sample->update(['status' => 'draft', 'published_at' => null]);

    $this->seed(YoutubePublishedContentSeeder::class);

    expect(Episode::query()->count())->toBe(53);

    $sample->refresh();
    expect($sample->status)->toBe('draft')
        ->and($sample->published_at)->toBeNull();
});
