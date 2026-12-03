<?php

namespace App\Support;

use App\Jobs\FetchShortThumbnailJob;
use App\Models\Episode;
use App\Services\Youtube\EpisodeThumbnailFetcher;

class QueuesShortThumbnailFetch
{
    public static function dispatchIfNeeded(Episode $episode): void
    {
        if (! $episode->isShort()) {
            return;
        }

        $fetcher = app(EpisodeThumbnailFetcher::class);

        if (! $fetcher->episodeNeedsFetch($episode)) {
            return;
        }

        FetchShortThumbnailJob::dispatch($episode->id);
    }
}
