<?php

namespace Tests\Concerns;

use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Models\PrintablePreview;
use Illuminate\Support\Facades\Storage;

trait BuildsPrintableFixtures
{
    protected function seedPrintableFixture(array $overrides = []): Printable
    {
        $printable = Printable::query()->create(array_merge([
            'slug' => 'test-printable',
            'title' => 'Test Printable',
            'summary' => 'Summary',
            'access' => 'free',
            'status' => 'published',
            'published_at' => now(),
        ], $overrides));

        Storage::disk('public')->put('printables/previews/preview.webp', 'webp-image');
        $previewAsset = MediaAsset::query()->create([
            'disk' => 'public',
            'path' => 'printables/previews/preview.webp',
            'kind' => 'image',
            'visibility' => 'public',
            'mime' => 'image/webp',
            'size_bytes' => 12,
        ]);
        PrintablePreview::query()->create([
            'printable_id' => $printable->id,
            'media_asset_id' => $previewAsset->id,
            'sort' => 1,
        ]);

        Storage::disk('local')->put('printables/secret.pdf', '%PDF-1.4 secret');
        $pdfAsset = MediaAsset::query()->create([
            'disk' => 'local',
            'path' => 'printables/secret.pdf',
            'kind' => 'pdf',
            'visibility' => 'private',
            'mime' => 'application/pdf',
            'size_bytes' => 17,
        ]);
        PrintableFile::query()->create([
            'printable_id' => $printable->id,
            'media_asset_id' => $pdfAsset->id,
            'sort' => 1,
            'source_name' => 'Pack.pdf',
            'label' => 'Activity pack',
            'pages' => 4,
        ]);

        return $printable->fresh(['previews.mediaAsset', 'files.mediaAsset']);
    }
}
