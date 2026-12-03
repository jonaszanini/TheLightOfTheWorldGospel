<?php

namespace App\Services\Youtube;

use App\Models\Episode;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use SimpleXMLElement;
use Throwable;

class RssFeedImporter
{
    public function __construct(
        private readonly YoutubeMetadataParser $metadataParser,
    ) {}

    /**
     * @return array{created: int, updated: int, skipped: int}
     */
    public function importFromUrl(string $feedUrl): array
    {
        $response = Http::timeout(30)->get($feedUrl);
        if (! $response->successful()) {
            throw new \RuntimeException('YouTube RSS feed request failed with status '.$response->status());
        }

        return $this->importFromXml($response->body());
    }

    /**
     * @return array{created: int, updated: int, skipped: int}
     */
    public function importFromXml(string $xml): array
    {
        $feed = new SimpleXMLElement($xml);
        $feed->registerXPathNamespace('atom', 'http://www.w3.org/2005/Atom');
        $feed->registerXPathNamespace('media', 'http://search.yahoo.com/mrss/');
        $feed->registerXPathNamespace('yt', 'http://www.youtube.com/xml/schemas/2015');

        $counts = ['created' => 0, 'updated' => 0, 'skipped' => 0];

        foreach ($feed->entry as $entry) {
            $namespaces = $entry->getNameSpaces(true);
            $media = $entry->children($namespaces['media'] ?? 'http://search.yahoo.com/mrss/');
            $yt = $entry->children($namespaces['yt'] ?? 'http://www.youtube.com/xml/schemas/2015');

            $linkHref = '';
            foreach ($entry->link as $link) {
                if ((string) ($link['rel'] ?? 'alternate') === 'alternate') {
                    $linkHref = (string) $link['href'];
                    break;
                }
            }

            $youtubeId = $this->extractYoutubeId((string) $entry->id, $linkHref, isset($yt->videoId) ? (string) $yt->videoId : null);
            if ($youtubeId === null) {
                $counts['skipped']++;

                continue;
            }

            $title = trim((string) $entry->title);
            $description = $this->entryDescription($entry, $media);
            $publishedAt = isset($entry->published) ? (string) $entry->published : null;

            $durationSeconds = null;
            if (isset($media->group->children('http://search.yahoo.com/mrss/')->content)) {
                foreach ($media->group->content as $content) {
                    $attrs = $content->attributes();
                    if (isset($attrs['duration'])) {
                        $durationSeconds = (int) $attrs['duration'];
                    }
                }
            }

            $videoType = $this->detectVideoType($title, $linkHref, $durationSeconds, isset($yt->duration) ? (int) $yt->duration : null);

            $episode = Episode::withTrashed()->where('youtube_id', $youtubeId)->first();
            $isNew = $episode === null;

            if ($isNew) {
                $episode = new Episode;
                $episode->youtube_id = $youtubeId;
                $episode->status = 'draft';
                $episode->source = 'ingest';
            }

            $summary = $this->metadataParser->parseSummary($description);
            $bibleReference = $this->metadataParser->parseBibleReference($description);
            $parentQuestions = $this->metadataParser->parseParentQuestions($description);
            $slugBase = $this->metadataParser->slugFromTitle($title);
            $slug = $this->uniqueSlug($slugBase, $episode->exists ? $episode->id : null);

            $episode->fill([
                'slug' => $episode->exists && $episode->slug ? $episode->slug : $slug,
                'title' => $title,
                'summary' => $summary,
                'bible_reference' => $bibleReference,
                'parent_questions' => $parentQuestions !== [] ? $parentQuestions : $episode->parent_questions,
                'duration_seconds' => $durationSeconds ?? $episode->duration_seconds,
                'video_type' => $videoType,
                'published_at' => $publishedAt ? now()->parse($publishedAt) : $episode->published_at,
            ]);

            if ($isNew) {
                $episode->slug = $slug;
            }

            $episode->save();

            if ($episode->thumbnail_path === null || $episode->thumbnail_path === '') {
                $this->downloadThumbnail($youtubeId);
                $episode->refresh();
            }

            $counts[$isNew ? 'created' : 'updated']++;
        }

        return $counts;
    }

    private function extractYoutubeId(string $id, string $linkHref, ?string $ytVideoId): ?string
    {
        if ($ytVideoId !== null && $ytVideoId !== '') {
            return $ytVideoId;
        }

        if (preg_match('/:video:(\w+)/', $id, $matches)) {
            return $matches[1];
        }

        if (preg_match('/(?:v=|\/shorts\/|\/vi\/)([A-Za-z0-9_-]{6,})/', $linkHref, $matches)) {
            return $matches[1];
        }

        return null;
    }

    private function entryDescription(SimpleXMLElement $entry, SimpleXMLElement $media): string
    {
        $mediaNs = 'http://search.yahoo.com/mrss/';
        if (isset($media->group)) {
            $group = $media->group->children($mediaNs);
            if (isset($group->description)) {
                return trim((string) $group->description);
            }
        }

        return trim((string) $entry->content);
    }

    /**
     * @return 'episode'|'short'
     */
    private function detectVideoType(string $title, string $link, ?int $mediaDuration, ?int $ytDuration): string
    {
        $duration = $ytDuration ?? $mediaDuration;
        if ($duration !== null && $duration <= 60) {
            return 'short';
        }

        if (str_contains($link, '/shorts/') || str_contains(strtolower($title), '#shorts')) {
            return 'short';
        }

        return 'episode';
    }

    private function uniqueSlug(string $base, ?int $ignoreId = null): string
    {
        $slug = $base;
        $suffix = 2;

        while (Episode::withTrashed()
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->where('slug', $slug)
            ->exists()) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    public function downloadThumbnail(string $youtubeId): ?string
    {
        $relativePath = 'thumbnails/'.$youtubeId.'.jpg';

        try {
            $url = 'https://i.ytimg.com/vi/'.$youtubeId.'/hqdefault.jpg';
            $response = Http::timeout(20)->get($url);

            if (! $response->successful()) {
                return null;
            }

            Storage::disk('public')->put($relativePath, $response->body());

            Episode::where('youtube_id', $youtubeId)->update([
                'thumbnail_path' => $relativePath,
            ]);

            return $relativePath;
        } catch (Throwable $exception) {
            Log::debug('YouTube thumbnail download skipped', [
                'youtube_id' => $youtubeId,
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    public function defaultFeedUrl(?string $channelId = null): string
    {
        $channelId = $channelId ?: (string) config('site.youtube_channel_id');

        return 'https://www.youtube.com/feeds/videos.xml?channel_id='.urlencode($channelId);
    }
}
