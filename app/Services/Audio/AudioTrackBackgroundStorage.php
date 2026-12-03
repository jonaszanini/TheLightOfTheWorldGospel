<?php

namespace App\Services\Audio;

use App\Models\MediaAsset;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AudioTrackBackgroundStorage
{
    public const DESKTOP_WIDTH = 1920;

    public const DESKTOP_HEIGHT = 1080;

    public const MOBILE_WIDTH = 1080;

    public const MOBILE_HEIGHT = 1920;

    public function storeDesktop(UploadedFile $file): MediaAsset
    {
        return $this->storeVariant($file, self::DESKTOP_WIDTH, self::DESKTOP_HEIGHT, 'desktop');
    }

    public function storeMobile(UploadedFile $file): MediaAsset
    {
        return $this->storeVariant($file, self::MOBILE_WIDTH, self::MOBILE_HEIGHT, 'mobile');
    }

    private function storeVariant(UploadedFile $file, int $targetWidth, int $targetHeight, string $variant): MediaAsset
    {
        $mime = $file->getMimeType() ?? 'application/octet-stream';
        if (! in_array($mime, ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], true)) {
            throw ValidationException::withMessages([
                'file' => 'Background must be a JPEG, PNG, WebP, or GIF image.',
            ]);
        }

        $sourcePath = $file->getRealPath();
        if ($sourcePath === false) {
            throw ValidationException::withMessages(['file' => 'Could not read the uploaded image.']);
        }

        $image = $this->loadImage($sourcePath, $mime);
        if ($image === null) {
            throw ValidationException::withMessages(['file' => 'Could not decode the uploaded image.']);
        }

        $resized = $this->coverResize($image, $targetWidth, $targetHeight);
        imagedestroy($image);

        ob_start();
        imagewebp($resized, null, 85);
        $bytes = ob_get_clean() ?: '';
        imagedestroy($resized);

        if ($bytes === '') {
            throw ValidationException::withMessages(['file' => 'Could not encode background as WebP.']);
        }

        $storagePath = 'audio/backgrounds/'.$variant.'-'.Str::uuid()->toString().'.webp';
        Storage::disk('public')->put($storagePath, $bytes);

        return MediaAsset::query()->create([
            'disk' => 'public',
            'path' => $storagePath,
            'kind' => 'image',
            'visibility' => 'public',
            'mime' => 'image/webp',
            'size_bytes' => strlen($bytes),
            'checksum' => hash('sha256', $bytes),
        ]);
    }

    public static function publicUrlForAsset(?MediaAsset $asset): ?string
    {
        if ($asset === null || $asset->disk !== 'public' || $asset->visibility !== 'public') {
            return null;
        }

        $normalized = str_replace(DIRECTORY_SEPARATOR, '/', ltrim($asset->path, '/'));

        return Storage::disk('public')->url($normalized);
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

    private function coverResize(\GdImage $source, int $targetWidth, int $targetHeight): \GdImage
    {
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $scale = max($targetWidth / $sourceWidth, $targetHeight / $sourceHeight);
        $scaledWidth = (int) ceil($sourceWidth * $scale);
        $scaledHeight = (int) ceil($sourceHeight * $scale);

        $scaled = imagecreatetruecolor($scaledWidth, $scaledHeight);
        imagecopyresampled($scaled, $source, 0, 0, 0, 0, $scaledWidth, $scaledHeight, $sourceWidth, $sourceHeight);

        $cropX = max(0, (int) floor(($scaledWidth - $targetWidth) / 2));
        $cropY = max(0, (int) floor(($scaledHeight - $targetHeight) / 2));

        $cropped = imagecreatetruecolor($targetWidth, $targetHeight);
        imagecopy($cropped, $scaled, 0, 0, $cropX, $cropY, $targetWidth, $targetHeight);
        imagedestroy($scaled);

        return $cropped;
    }
}
