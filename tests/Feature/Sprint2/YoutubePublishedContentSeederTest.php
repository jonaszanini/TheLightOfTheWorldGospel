<?php

use App\Models\Episode;
use Database\Seeders\YoutubePublishedContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class)->group('Sprint2');

it('seeds published channel videos from the static json list', function () {
    Http::fake([
        'i*.ytimg.com/*' => Http::response('jpg-bytes', 200),
        'i.ytimg.com/*' => Http::response('jpg-bytes', 200),
    ]);

    $this->seed(YoutubePublishedContentSeeder::class);

    expect(Episode::query()->count())->toBe(15)
        ->and(Episode::query()->where('status', 'published')->count())->toBe(15)
        ->and(Episode::query()->where('video_type', 'short')->count())->toBeGreaterThan(0)
        ->and(Episode::query()->where('video_type', 'episode')->whereNotNull('story_id')->count())
        ->toBeGreaterThan(0);
});
