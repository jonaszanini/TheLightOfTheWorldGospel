<?php

namespace App\Services\Printables;

use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintablePreview;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PrintablePreviewStorage
{
    public const MAX_PREVIEWS = 6;

    public const MAX_WIDTH = 1200;

    public function storeForPrintable(Printable $printable, UploadedFile $file): PrintablePreview
    {
        $count = $printable->previews()->count();
        if ($count >= self::MAX_PREVIEWS) {
            throw ValidationException::withMessages([
                'file' => 'A printable may have at most '.self::MAX_PREVIEWS.' preview images.',
            ]);
        }

        $mime = $file->getMimeType() ?? 'application/octet-stream';
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            throw ValidationException::withMessages(['file' => 'Preview must be a JPEG, PNG, WebP, or GIF image.']);
        }

        [$path, $size, $checksum] = $this->processToWebp($file);

        $asset = MediaAsset::query()->create([
            'disk' => 'public',
            'path' => $path,
            'kind' => 'image',
            'visibility' => 'public',
            'mime' => 'image/webp',
            'size_bytes' => $size,
            'checksum' => $checksum,
        ]);

        $sort = (int) $printable->previews()->max('sort');
        $sort++;

        return PrintablePreview::query()->create([
            'printable_id' => $printable->id,
            'media_asset_id' => $asset->id,
            'sort' => $sort,
        ]);
    }

    /**
     * @return array{0: string, 1: int, 2: string}
     */
    private function processToWebp(UploadedFile $file): array
    {
        $sourcePath = $file->getRealPath();
        if ($sourcePath === false) {
            throw ValidationException::withMessages(['file' => 'Could not read the uploaded image.']);
        }

        $image = $this->loadImage($sourcePath, $file->getMimeType() ?? '');
        if ($image === null) {
            throw ValidationException::withMessages(['file' => 'Could not decode the uploaded image.']);
        }

        $width = imagesx($image);
        $height = imagesy($image);

        if ($width > self::MAX_WIDTH) {
            $newHeight = (int) round($height * (self::MAX_WIDTH / $width));
            $resized = imagecreatetruecolor(self::MAX_WIDTH, $newHeight);
            imagealphablending($resized, false);
            imagesavealpha($resized, true);
            imagecopyresampled($resized, $image, 0, 0, 0, 0, self::MAX_WIDTH, $newHeight, $width, $height);
            imagedestroy($image);
            $image = $resized;
        }

        ob_start();
        imagewebp($image, null, 85);
        $bytes = ob_get_clean() ?: '';
        imagedestroy($image);

        if ($bytes === '') {
            throw ValidationException::withMessages(['file' => 'Could not encode preview as WebP.']);
        }

        $relative = 'printables'.DIRECTORY_SEPARATOR.'previews'.DIRECTORY_SEPARATOR.Str::uuid()->toString().'.webp';
        $storagePath = str_replace(DIRECTORY_SEPARATOR, '/', $relative);
        Storage::disk('public')->put($storagePath, $bytes);

        return [$storagePath, strlen($bytes), hash('sha256', $bytes)];
    }

    private function loadImage(string $path, string $mime): ?\GdImage
    {
        return match ($mime) {
            'image/jpeg', 'image/jpg' => @imagecreatefromjpeg($path) ?: null,
            'image/png' => @imagecreatefrompng($path) ?: null,
            'image/webp' => @imagecreatefromwebp($path) ?: null,
            'image/gif' => @imagecreatefromgif($path) ?: null,
            default => null,
        };
    }

    public static function publicUrlForPath(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        $canonical = rtrim((string) config('site.canonical_url'), '/');
        $normalized = str_replace(DIRECTORY_SEPARATOR, '/', ltrim($path, '/'));

        return $canonical.'/storage/'.$normalized;
    }
}
