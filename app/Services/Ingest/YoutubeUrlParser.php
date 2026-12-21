<?php

namespace App\Services\Ingest;

class YoutubeUrlParser
{
    public static function extractVideoId(?string $url): ?string
    {
        if ($url === null || trim($url) === '') {
            return null;
        }

        $url = trim($url);

        if (preg_match('/^[A-Za-z0-9_-]{11}$/', $url) === 1) {
            return $url;
        }

        if (preg_match('~(?:youtu\.be/|youtube\.com/(?:watch\?v=|embed/|shorts/))([A-Za-z0-9_-]{6,})~', $url, $matches) === 1) {
            return $matches[1];
        }

        if (preg_match('~[?&]v=([A-Za-z0-9_-]{6,})~', $url, $matches) === 1) {
            return $matches[1];
        }

        return null;
    }
}
