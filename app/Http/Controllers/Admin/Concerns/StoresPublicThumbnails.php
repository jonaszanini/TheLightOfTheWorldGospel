<?php

namespace App\Http\Controllers\Admin\Concerns;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

trait StoresPublicThumbnails
{
    protected function storeThumbnail(?UploadedFile $file, ?string $existingPath): ?string
    {
        if ($file === null) {
            return $existingPath;
        }

        if ($existingPath !== null && $existingPath !== '') {
            Storage::disk('public')->delete($existingPath);
        }

        return $file->store('thumbnails', 'public');
    }
}
