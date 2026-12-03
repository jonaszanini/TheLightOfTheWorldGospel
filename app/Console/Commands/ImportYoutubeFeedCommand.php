<?php

namespace App\Console\Commands;

use App\Services\Youtube\RssFeedImporter;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class ImportYoutubeFeedCommand extends Command
{
    protected $signature = 'lotw:import-youtube-feed
                            {--channel-id= : YouTube channel ID override}
                            {--fixture= : Path to local RSS XML for testing}';

    protected $description = 'Import or update episodes from the public YouTube channel RSS feed';

    public function handle(RssFeedImporter $importer): int
    {
        $fixture = $this->option('fixture');

        try {
            if (is_string($fixture) && $fixture !== '') {
                if (! File::exists($fixture)) {
                    $this->error('Fixture file not found: '.$fixture);

                    return self::FAILURE;
                }

                $counts = $importer->importFromXml(File::get($fixture));
            } else {
                $channelId = $this->option('channel-id') ?: (string) config('site.youtube_channel_id');
                $feedUrl = $importer->defaultFeedUrl($channelId);
                $this->info('Fetching '.$feedUrl);
                $counts = $importer->importFromUrl($feedUrl);
            }
        } catch (\Throwable $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->info(sprintf(
            'Import complete. Created: %d, updated: %d, skipped: %d',
            $counts['created'],
            $counts['updated'],
            $counts['skipped'],
        ));

        return self::SUCCESS;
    }
}
