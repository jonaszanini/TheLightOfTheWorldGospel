<?php

namespace App\Services\Youtube;

use App\Models\Episode;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

class EpisodeThumbnailFetcher
{
    private const HTTP_TIMEOUT_SECONDS = 20;

    private const TARGET_WIDTH = 480;

    /**
     * @var list<string>
     */
    private const SHORT_CANDIDATE_SUFFIXES = [
        'oar2.jpg',
        'hq720.jpg',
        'maxresdefault.jpg',
        'hqdefault.jpg',
        'sddefault.jpg',
    ];

    /**
     * @var list<string>
     */
    private const LANDSCAPE_CANDIDATE_SUFFIXES = [
        'hq720.jpg',
        'maxresdefault.jpg',
        'hqdefault.jpg',
        'sddefault.jpg',
    ];

    public function episodeNeedsFetch(Episode $episode, bool $force = false): bool
    {
        $youtubeId = $episode->youtube_id;
        if ($youtubeId === null || $youtubeId === '') {
            return false;
        }

        if ($force) {
            return true;
        }

        $path = $episode->thumbnail_path;
        if ($path === null || $path === '') {
            return true;
        }

        if ($episode->isShort() && ! $this->isCurrentShortThumbnailPath($path)) {
            return true;
        }

        return ! Storage::disk('public')->exists($path);
    }

    public function isCurrentShortThumbnailPath(?string $path): bool
    {
        if ($path === null || $path === '') {
            return false;
        }

        return str_starts_with(str_replace('\\', '/', $path), 'thumbnails/shorts/');
    }

    public function fetchForEpisode(Episode $episode, bool $force = false): bool
    {
        if (! $this->episodeNeedsFetch($episode, $force)) {
            return false;
        }

        $youtubeId = (string) $episode->youtube_id;
        $preferVertical = $episode->isShort();
        $storedPath = $this->downloadAndStore($youtubeId, $preferVertical);

        if ($storedPath === null) {
            return false;
        }

        $previousPath = $episode->thumbnail_path;

        $episode->forceFill(['thumbnail_path' => $storedPath])->save();

        if (
            $previousPath !== null
            && $previousPath !== ''
            && $previousPath !== $storedPath
            && Storage::disk('public')->exists($previousPath)
        ) {
            Storage::disk('public')->delete($previousPath);
        }

        return true;
    }

    public function downloadAndStore(string $youtubeId, bool $preferVertical = false): ?string
    {
        $candidates = $preferVertical
            ? self::SHORT_CANDIDATE_SUFFIXES
            : self::LANDSCAPE_CANDIDATE_SUFFIXES;

        $imageBytes = null;

        foreach ($candidates as $suffix) {
            $url = 'https://i.ytimg.com/vi/'.$youtubeId.'/'.$suffix;

            try {
                $response = Http::timeout(self::HTTP_TIMEOUT_SECONDS)->get($url);

                if ($response->successful() && $response->body() !== '') {
                    $imageBytes = $response->body();

                    break;
                }
            } catch (Throwable $exception) {
                Log::debug('YouTube thumbnail candidate failed', [
                    'youtube_id' => $youtubeId,
                    'url' => $url,
                    'message' => $exception->getMessage(),
                ]);
            }
        }

        if ($imageBytes === null) {
            Log::warning('YouTube thumbnail download failed for all candidates', [
                'youtube_id' => $youtubeId,
            ]);

            return null;
        }

        return $this->storeProcessedImage($youtubeId, $imageBytes, $preferVertical);
    }

    private function storeProcessedImage(string $youtubeId, string $imageBytes, bool $preferVertical): ?string
    {
        $useWebp = function_exists('imagewebp');

        try {
            $processed = $this->resizeImage($imageBytes, $preferVertical);

            if ($processed === null) {
                $extension = 'jpg';
                $contents = $imageBytes;
            } else {
                [$contents, $extension] = $processed;
            }

            $folder = $preferVertical ? 'thumbnails/shorts' : 'thumbnails';
            $relativePath = $folder.'/'.$youtubeId.'.'.$extension;

            Storage::disk('public')->put($relativePath, $contents);

            return $relativePath;
        } catch (Throwable $exception) {
            Log::warning('YouTube thumbnail processing failed', [
                'youtube_id' => $youtubeId,
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    /**
     * @return array{0: string, 1: string}|null
     */
    private function resizeImage(string $imageBytes, bool $preferVertical): ?array
    {
        if (! function_exists('imagecreatefromstring')) {
            return null;
        }

        $source = @imagecreatefromstring($imageBytes);

        if ($source === false) {
            return null;
        }

        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);

        if ($sourceWidth <= 0 || $sourceHeight <= 0) {
            imagedestroy($source);

            return null;
        }

        $targetWidth = min(self::TARGET_WIDTH, $sourceWidth);
        $targetHeight = (int) round($targetWidth * ($sourceHeight / $sourceWidth));

        if ($preferVertical && $sourceHeight > $sourceWidth) {
            $maxHeight = (int) round(self::TARGET_WIDTH * (16 / 9));
            if ($targetHeight > $maxHeight) {
                $targetHeight = $maxHeight;
                $targetWidth = (int) round($targetHeight * ($sourceWidth / $sourceHeight));
            }
        }

        $resized = imagecreatetruecolor($targetWidth, $targetHeight);
        imagecopyresampled(
            $resized,
            $source,
            0,
            0,
            0,
            0,
            $targetWidth,
            $targetHeight,
            $sourceWidth,
            $sourceHeight,
        );
        imagedestroy($source);

        if (function_exists('imagewebp')) {
            ob_start();
            imagewebp($resized, null, 85);
            $contents = (string) ob_get_clean();
            imagedestroy($resized);

            if ($contents !== '') {
                return [$contents, 'webp'];
            }
        }

        ob_start();
        imagejpeg($resized, null, 85);
        $contents = (string) ob_get_clean();
        imagedestroy($resized);

        if ($contents === '') {
            return null;
        }

        return [$contents, 'jpg'];
    }
}
