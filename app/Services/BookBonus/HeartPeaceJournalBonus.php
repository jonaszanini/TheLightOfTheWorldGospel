<?php

namespace App\Services\BookBonus;

use Illuminate\Support\Facades\Storage;

class HeartPeaceJournalBonus
{
    public static function disk(): string
    {
        return (string) config('book_bonus.heart_peace_k4r.disk', 'local');
    }

    public static function storagePath(): string
    {
        return (string) config('book_bonus.heart_peace_k4r.storage_path');
    }

    public static function downloadFilename(): string
    {
        return (string) config('book_bonus.heart_peace_k4r.download_filename');
    }

    public static function isAvailable(): bool
    {
        $path = self::storagePath();

        if ($path === '') {
            return false;
        }

        return Storage::disk(self::disk())->exists($path);
    }
}
