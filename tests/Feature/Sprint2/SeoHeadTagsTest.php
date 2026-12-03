<?php

use App\Models\Episode;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class)->group('Sprint2');

it('renders open graph, twitter, and json-ld tags in the html shell', function () {
    Episode::factory()->published()->create([
        'slug' => 'seo-episode',
        'title' => 'SEO Episode Title',
        'summary' => 'A calm summary for crawlers.',
        'youtube_id' => 'seo12345678',
        'thumbnail_path' => 'thumbnails/seo12345678.jpg',
    ]);

    $response = $this->get('/episodes/seo-episode');

    $response->assertSuccessful();
    $html = $response->getContent();

    expect($html)
        ->toContain('property="og:title"')
        ->toContain('property="og:description"')
        ->toContain('name="twitter:card"')
        ->toContain('application/ld+json')
        ->toContain('VideoObject');
});
