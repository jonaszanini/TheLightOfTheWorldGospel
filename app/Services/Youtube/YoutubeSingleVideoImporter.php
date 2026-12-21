<?php

namespace App\Services\Youtube;

use App\Models\Episode;
use App\Models\Series;
use App\Services\Ingest\YoutubeUrlParser;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use RuntimeException;

class YoutubeSingleVideoImporter
{
    public function __construct(
        public YoutubeMetadataParser $metadataParser,
        public EpisodeThumbnailFetcher $thumbnailFetcher,
    ) {}

    /**
     * @return array{episode: Episode, created: bool}
     */
    public function import(
        string $urlOrId,
        bool $publishNow = false,
        ?string $videoTypeOverride = null,
    ): array {
        $youtubeId = YoutubeUrlParser::extractVideoId($urlOrId);

        if ($youtubeId === null) {
            throw new InvalidArgumentException('Please enter a valid YouTube video URL, Shorts URL, or 11-character video ID.');
        }

        $metadata = $this->fetchMetadata($youtubeId);

        if ($metadata['title'] === '') {
            throw new RuntimeException('Could not fetch video metadata from YouTube. Please check the URL and try again.');
        }

        $videoType = $this->resolveVideoType(
            $urlOrId,
            $metadata['title'],
            $metadata['duration_seconds'],
            $videoTypeOverride,
        );

        $summary = $this->metadataParser->parseSummary($metadata['description']);
        $bibleReference = $this->metadataParser->parseBibleReference($metadata['description']);
        $parentQuestions = $this->metadataParser->parseParentQuestions($metadata['description']);
        $seriesSlug = $this->metadataParser->seriesSlugFromReference($bibleReference);
        $seriesId = $seriesSlug !== null
            ? Series::query()->where('slug', $seriesSlug)->value('id')
            : null;

        $episode = Episode::withTrashed()->where('youtube_id', $youtubeId)->first();
        $isNew = $episode === null;

        if ($isNew) {
            $episode = new Episode;
            $episode->youtube_id = $youtubeId;
            $episode->status = 'draft';
            $episode->source = 'admin';
            $episode->slug = $this->uniqueSlug($this->metadataParser->slugFromTitle($metadata['title']));
        } elseif ($episode->trashed()) {
            $episode->restore();
        }

        $publishedAt = $this->parsePublishedAt($metadata['published_at']);

        $episode->fill([
            'title' => $metadata['title'],
            'summary' => $summary ?? $episode->summary,
            'bible_reference' => $bibleReference ?? $episode->bible_reference,
            'parent_questions' => $parentQuestions !== [] ? $parentQuestions : $episode->parent_questions,
            'duration_seconds' => $metadata['duration_seconds'] ?? $episode->duration_seconds,
            'series_id' => $seriesId ?? $episode->series_id,
            'video_type' => $videoType,
            'age_range' => $episode->age_range ?: 'Ages 3 to 8',
        ]);

        if ($publishNow) {
            $timestamp = $publishedAt ?? now();
            $episode->status = 'published';
            $episode->published_at = $episode->published_at ?? $timestamp;
            $episode->published_public_at = $episode->published_public_at ?? $timestamp;
            $episode->published_for_members_at = $episode->published_for_members_at ?? $timestamp;
        } elseif ($isNew && $publishedAt !== null) {
            $episode->published_at = $publishedAt;
        }

        $episode->save();

        if ($this->thumbnailFetcher->episodeNeedsFetch($episode)) {
            $this->thumbnailFetcher->fetchForEpisode($episode);
            $episode->refresh();
        }

        return [
            'episode' => $episode,
            'created' => $isNew,
        ];
    }

    /**
     * @return array{title: string, description: string, duration_seconds: ?int, published_at: ?string}
     */
    private function fetchMetadata(string $youtubeId): array
    {
        $title = '';
        $description = '';
        $durationSeconds = null;
        $publishedAt = null;

        try {
            $response = Http::timeout(15)
                ->withHeaders([
                    'Accept-Language' => 'en-US,en;q=0.9',
                    'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                ])
                ->get('https://www.youtube.com/watch?v='.$youtubeId);

            if ($response->successful()) {
                $html = $response->body();

                if (preg_match('/var ytInitialPlayerResponse = (\{.+?\});(?:var |<\/script>)/s', $html, $matches) === 1) {
                    $decoded = json_decode($matches[1], true);

                    if (is_array($decoded)) {
                        $title = trim((string) ($decoded['videoDetails']['title'] ?? ''));
                        $description = trim((string) ($decoded['videoDetails']['shortDescription'] ?? ''));

                        if (isset($decoded['videoDetails']['lengthSeconds']) && is_numeric($decoded['videoDetails']['lengthSeconds'])) {
                            $durationSeconds = (int) $decoded['videoDetails']['lengthSeconds'];
                        }

                        $rawDate = $decoded['microformat']['playerMicroformatRenderer']['publishDate']
                            ?? $decoded['microformat']['playerMicroformatRenderer']['uploadDate']
                            ?? null;

                        if (is_string($rawDate) && trim($rawDate) !== '') {
                            $publishedAt = trim($rawDate);
                        }
                    }
                }
            }
        } catch (\Throwable) {
            // Fall through to oEmbed fallback.
        }

        if ($title === '') {
            try {
                $oembed = Http::timeout(10)->get('https://www.youtube.com/oembed', [
                    'url' => 'https://www.youtube.com/watch?v='.$youtubeId,
                    'format' => 'json',
                ]);

                if ($oembed->successful()) {
                    $data = $oembed->json();

                    if (is_array($data)) {
                        $title = trim((string) ($data['title'] ?? ''));
                    }
                }
            } catch (\Throwable) {
                // Handled by caller when title remains empty.
            }
        }

        return [
            'title' => $title,
            'description' => $description,
            'duration_seconds' => $durationSeconds,
            'published_at' => $publishedAt,
        ];
    }

    /**
     * @return 'episode'|'short'
     */
    private function resolveVideoType(
        string $urlOrId,
        string $title,
        ?int $durationSeconds,
        ?string $override,
    ): string {
        if ($override === 'episode' || $override === 'short') {
            return $override;
        }

        if (str_contains(strtolower($urlOrId), '/shorts/') || str_contains(strtolower($title), '#shorts')) {
            return 'short';
        }

        if ($durationSeconds !== null && $durationSeconds > 0 && $durationSeconds <= 60) {
            return 'short';
        }

        return 'episode';
    }

    private function uniqueSlug(string $base): string
    {
        $slug = $base !== '' ? $base : 'episode';
        $suffix = 2;

        while (Episode::withTrashed()->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    private function parsePublishedAt(?string $raw): ?Carbon
    {
        if ($raw === null || $raw === '') {
            return null;
        }

        try {
            return Carbon::parse($raw);
        } catch (\Throwable) {
            return null;
        }
    }
}
