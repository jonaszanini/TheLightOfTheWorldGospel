<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('Sprint2');

it('does not render a youtube iframe in the initial html before play', function () {
    Episode::factory()->published()->create([
        'slug' => 'facade-episode',
        'title' => 'Facade Episode',
        'youtube_id' => 'privacyTest01',
        'thumbnail_path' => 'thumbnails/privacyTest01.jpg',
    ]);

    $html = $this->get('/episodes/facade-episode')->assertSuccessful()->getContent();

    expect($html)->not->toContain('<iframe');
});

it('does not reference i.ytimg.com in the initial html', function () {
    Episode::factory()->published()->create([
        'slug' => 'local-thumb',
        'thumbnail_path' => 'thumbnails/local-thumb.jpg',
        'youtube_id' => 'thumb1234567',
    ]);

    $html = $this->get('/episodes/local-thumb')->assertSuccessful()->getContent();

    expect($html)->not->toContain('i.ytimg.com');
    expect($html)->not->toContain('i1.ytimg.com');
    expect($html)->not->toContain('i2.ytimg.com');
});
