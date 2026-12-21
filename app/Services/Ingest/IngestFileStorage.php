<?php

namespace App\Services\Ingest;

use App\Models\MediaAsset;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\File\UploadedFile as SymfonyUploadedFile;

class IngestFileStorage
{
    /**
     * @return array{0: MediaAsset, 1: ?SymfonyUploadedFile}
     */
    public function storeUploadedFile(UploadedFile $file, string $kind = 'other', string $visibility = 'private'): MediaAsset
    {
        $this->assertAllowedMime($file->getMimeType() ?? 'application/octet-stream');
        $this->assertAllowedSize((int) $file->getSize());

        $kind = self::kindFromMime($file->getMimeType() ?? 'application/octet-stream');
        $visibility = $this->enforceVisibility($kind, $visibility);
        $disk = $visibility === 'public' ? 'public' : 'local';
        $directory = 'ingest/'.date('Y/m');
        $filename = Str::uuid()->toString().'.'.$file->guessExtension();
        $path = $file->storeAs($directory, $filename, $disk);

        return MediaAsset::query()->create([
            'disk' => $disk,
            'path' => $path,
            'kind' => $kind,
            'visibility' => $visibility,
            'mime' => $file->getMimeType() ?? 'application/octet-stream',
            'size_bytes' => (int) $file->getSize(),
            'checksum' => hash_file('sha256', $file->getRealPath() ?: ''),
        ]);
    }

    /**
     * @param  array<string, mixed>  $reference
     */
    public function attachReference(array $reference, string $kind = 'other', string $visibility = 'private'): MediaAsset
    {
        $visibility = $this->enforceVisibility($kind, $visibility);
        if (isset($reference['media_asset_id'])) {
            $asset = MediaAsset::query()->findOrFail((int) $reference['media_asset_id']);

            return $asset;
        }

        $mime = (string) ($reference['mime'] ?? 'application/octet-stream');
        $size = (int) ($reference['size_bytes'] ?? 0);
        $path = (string) ($reference['storage_path'] ?? '');

        $this->assertAllowedMime($mime);
        $this->assertAllowedSize($size);

        $normalizedPath = str_replace('\\', '/', $path);
        if (
            $normalizedPath === ''
            || str_contains($normalizedPath, '..')
            || str_contains($normalizedPath, "\0")
            || str_starts_with($normalizedPath, '/')
            || ! str_starts_with($normalizedPath, 'ingest/')
        ) {
            throw ValidationException::withMessages(['file' => 'Invalid storage_path reference.']);
        }

        if (! Storage::disk('local')->exists($normalizedPath)) {
            throw ValidationException::withMessages(['file' => 'Referenced file was not found on the private disk.']);
        }

        return MediaAsset::query()->create([
            'disk' => 'local',
            'path' => $normalizedPath,
            'kind' => $kind,
            'visibility' => $visibility,
            'mime' => $mime,
            'size_bytes' => $size,
            'checksum' => $reference['checksum'] ?? null,
        ]);
    }

    private function assertAllowedMime(string $mime): void
    {
        $allowed = config('ingest.allowed_mimes', []);

        if (! in_array($mime, $allowed, true)) {
            throw ValidationException::withMessages([
                'file' => 'MIME type not allowed for ingest: '.$mime,
            ]);
        }
    }

    private function assertAllowedSize(int $bytes): void
    {
        $max = (int) config('ingest.max_upload_bytes', 52_428_800);

        if ($bytes <= 0 || $bytes > $max) {
            throw ValidationException::withMessages([
                'file' => 'File size is outside allowed ingest limits.',
            ]);
        }
    }

    public static function kindFromMime(string $mime): string
    {
        return match (true) {
            str_starts_with($mime, 'image/') => 'image',
            $mime === 'application/pdf' => 'pdf',
            str_starts_with($mime, 'audio/') => 'mp3',
            default => 'other',
        };
    }

    private function enforceVisibility(string $kind, string $requested): string
    {
        if (in_array($kind, ['pdf', 'mp3'], true)) {
            return 'private';
        }

        return $requested === 'public' ? 'public' : 'private';
    }
}
