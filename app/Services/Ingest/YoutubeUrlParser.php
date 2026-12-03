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

        if (preg_match('~(?:youtu\.be/|youtube\.com/watch\?v=|youtube\.com/embed/)([A-Za-z0-9_-]{6,})~', $url, $matches) === 1) {
            return $matches[1];
        }

        return null;
    }
}
