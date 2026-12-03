<?php

use App\Models\LeadMagnet;
use App\Models\MediaAsset;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;

uses(RefreshDatabase::class)->group('sprint5');

it('refuses lead magnet downloads when the asset is not on the private disk', function () {
    Storage::fake('local');
    Storage::fake('public');

    $asset = MediaAsset::query()->create([
        'disk' => 'public',
        'path' => 'packs/test.pdf',
        'kind' => 'pdf',
        'visibility' => 'public',
        'mime' => 'application/pdf',
        'size_bytes' => 1,
    ]);

    $magnet = LeadMagnet::query()->create([
        'slug' => 'free-coloring-pack',
        'title' => 'Free pack',
        'status' => 'published',
        'primary_asset_id' => $asset->id,
    ]);

    $url = URL::temporarySignedRoute(
        'lead-magnet.download',
        now()->addHour(),
        ['slug' => $magnet->slug, 'email' => 'adult@example.com'],
    );

    $this->get($url)->assertNotFound();
});
