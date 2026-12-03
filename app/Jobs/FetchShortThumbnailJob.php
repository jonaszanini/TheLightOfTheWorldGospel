<?php

namespace App\Jobs;

use App\Models\Episode;
use App\Services\Youtube\EpisodeThumbnailFetcher;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class FetchShortThumbnailJob implements ShouldQueue
{
    use Queueable;

    public function __construct(public int $episodeId) {}

    public function handle(EpisodeThumbnailFetcher $fetcher): void
    {
        $episode = Episode::query()->find($this->episodeId);

        if ($episode === null || ! $episode->isShort()) {
            return;
        }

        $fetcher->fetchForEpisode($episode);
    }
}
