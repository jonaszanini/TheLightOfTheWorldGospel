<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('includes first-party thumbnail urls for shorts on the episodes index', function () {
    config(['filesystems.disks.public.url' => '/storage']);

    Storage::fake('public');
    Storage::disk('public')->put('thumbnails/short-on-index.jpg', 'thumb-bytes');

    Episode::factory()->published()->short()->create([
        'slug' => 'short-on-index',
        'title' => 'A friendly short',
        'youtube_id' => 'shortonidx',
        'thumbnail_path' => 'thumbnails/short-on-index.jpg',
    ]);

    $html = $this->get('/episodes')->assertSuccessful()->getContent();

    expect($html)->toContain('short-on-index.jpg')
        ->and($html)->toContain('thumbnailUrl')
        ->and($html)->toContain('A friendly short')
        ->and($html)->not->toContain('i.ytimg.com');
});

it('does not reference i.ytimg.com anywhere on the episodes index html', function () {
    Episode::factory()->published()->short()->create([
        'slug' => 'short-no-thumb',
        'title' => 'Short without thumb',
        'youtube_id' => 'notumb00001',
        'thumbnail_path' => null,
    ]);

    $html = $this->get('/episodes')->assertSuccessful()->getContent();

    expect($html)->not->toContain('i.ytimg.com')
        ->and($html)->not->toContain('img.youtube.com');
});
