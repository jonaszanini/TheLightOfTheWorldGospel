<?php

namespace App\Console\Commands;

use App\Models\Episode;
use App\Services\Youtube\EpisodeThumbnailFetcher;
use Illuminate\Console\Command;

class FetchShortThumbnailsCommand extends Command
{
    protected $signature = 'shorts:fetch-thumbnails
                            {--force : Re-download thumbnails even when a file already exists}';

    protected $description = 'Download and store local thumbnails for YouTube shorts missing an image';

    public function handle(EpisodeThumbnailFetcher $fetcher): int
    {
        $force = (bool) $this->option('force');

        $episodes = Episode::query()
            ->where('video_type', 'short')
            ->whereNotNull('youtube_id')
            ->where('youtube_id', '!=', '')
            ->orderBy('id')
            ->get();

        $fetched = 0;
        $skipped = 0;
        $failed = 0;

        foreach ($episodes as $episode) {
            if (! $force && ! $fetcher->episodeNeedsFetch($episode)) {
                $skipped++;

                continue;
            }

            $ok = $fetcher->fetchForEpisode($episode, $force);

            if ($ok) {
                $fetched++;
                $this->line('Stored thumbnail for '.$episode->youtube_id);

                continue;
            }

            $failed++;
            $this->warn('Failed thumbnail for '.$episode->youtube_id);
        }

        $this->info(sprintf(
            'Done. Fetched: %d, skipped: %d, failed: %d',
            $fetched,
            $skipped,
            $failed,
        ));

        return self::SUCCESS;
    }
}
