<?php

namespace Database\Seeders;

use App\Models\Episode;
use App\Models\Series;
use App\Models\Story;
use App\Services\Youtube\YoutubeMetadataParser;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class YoutubePublishedContentSeeder extends Seeder
{
    public function run(): void
    {
        $path = database_path('seeders/data/youtube-public-videos.json');

        if (! File::exists($path)) {
            return;
        }

        /** @var array{channel_id?: string, videos: list<array<string, mixed>>} $payload */
        $payload = json_decode(File::get($path), true, flags: JSON_THROW_ON_ERROR);

        $parser = app(YoutubeMetadataParser::class);

        $seriesMap = $this->ensureSeries();

        foreach ($payload['videos'] as $video) {
            $youtubeId = (string) $video['youtube_id'];
            $title = (string) $video['title'];
            $description = (string) ($video['description'] ?? '');
            $type = (string) ($video['type'] ?? 'episode');
            $publishedAt = $video['published_at'] ?? null;

            $summary = $parser->parseSummary($description);
            $bibleReference = $parser->parseBibleReference($description);
            $parentQuestions = $parser->parseParentQuestions($description);
            $slug = $this->uniqueEpisodeSlug($parser->slugFromTitle($title), $youtubeId);

            $seriesSlug = $parser->seriesSlugFromReference($bibleReference);
            $seriesId = $seriesSlug && isset($seriesMap[$seriesSlug]) ? $seriesMap[$seriesSlug]->id : null;

            $episode = Episode::withTrashed()->firstOrNew(['youtube_id' => $youtubeId]);
            $isNew = ! $episode->exists;

            $episode->fill([
                'slug' => $isNew ? $slug : $episode->slug,
                'title' => $title,
                'summary' => $summary,
                'bible_reference' => $bibleReference,
                'parent_questions' => $parentQuestions !== [] ? $parentQuestions : null,
                'duration_seconds' => isset($video['duration_seconds']) && is_numeric($video['duration_seconds']) ? (int) $video['duration_seconds'] : $episode->duration_seconds,
                'series_id' => $seriesId,
                'video_type' => $type === 'short' ? 'short' : 'episode',
            ]);

            if ($isNew) {
                $episode->status = 'published';
                $episode->source = 'admin';
                $episode->published_at = $publishedAt ? now()->parse($publishedAt) : now();
                $episode->published_public_at = $episode->published_at;
                $episode->published_for_members_at = $episode->published_at;
                $episode->slug = $slug;
            } elseif ($episode->status === 'published') {
                $publishedTimestamp = $episode->published_at ?? ($publishedAt ? now()->parse($publishedAt) : now());
                $episode->published_at ??= $publishedTimestamp;
                $episode->published_public_at ??= $publishedTimestamp;
                $episode->published_for_members_at ??= $publishedTimestamp;
            }

            $episode->save();

            if ($episode->thumbnail_path === null && ! empty($video['thumbnail'])) {
                $this->downloadThumbnailFromUrl($youtubeId, (string) $video['thumbnail']);
                $episode->refresh();
            }

            if ($type === 'episode' && $seriesId !== null && $bibleReference !== null) {
                $storySlug = $this->uniqueStorySlug($seriesId, $slug);
                $verseText = $this->extractVerseText($description);
                $story = Story::withTrashed()->firstOrNew([
                    'series_id' => $seriesId,
                    'slug' => $storySlug,
                ]);

                $storyIsNew = ! $story->exists;

                $story->fill([
                    'title' => $title,
                    'bible_reference' => $bibleReference,
                    'verse_text' => $verseText,
                    'body' => $summary ?? $title,
                    'seo_title' => $title,
                    'seo_description' => $summary,
                ]);

                if ($storyIsNew) {
                    $story->status = 'published';
                    $story->published_at = $episode->published_at;
                }

                $story->save();

                if ($episode->story_id === null) {
                    $episode->story_id = $story->id;
                    $episode->save();
                }
            }
        }
    }

    /**
     * @return array<string, Series>
     */
    private function ensureSeries(): array
    {
        $definitions = [
            'genesis' => ['title' => 'Genesis', 'testament' => 'old', 'sort' => 1],
            'joshua' => ['title' => 'Joshua', 'testament' => 'old', 'sort' => 6],
            'samuel' => ['title' => '1 Samuel', 'testament' => 'old', 'sort' => 9],
            'psalm' => ['title' => 'Psalms', 'testament' => 'old', 'sort' => 19],
            'psalms' => ['title' => 'Psalms', 'testament' => 'old', 'sort' => 19],
            'lamentations' => ['title' => 'Lamentations', 'testament' => 'old', 'sort' => 25],
            'matthew' => ['title' => 'Matthew', 'testament' => 'new', 'sort' => 40],
            'mark' => ['title' => 'Mark', 'testament' => 'new', 'sort' => 41],
            'luke' => ['title' => 'Luke', 'testament' => 'new', 'sort' => 42],
            'john' => ['title' => 'John', 'testament' => 'new', 'sort' => 43],
            'ephesians' => ['title' => 'Ephesians', 'testament' => 'new', 'sort' => 49],
            'colossians' => ['title' => 'Colossians', 'testament' => 'new', 'sort' => 51],
            'thessalonians' => ['title' => '1 Thessalonians', 'testament' => 'new', 'sort' => 52],
            'hebrews' => ['title' => 'Hebrews', 'testament' => 'new', 'sort' => 58],
        ];

        $map = [];
        foreach ($definitions as $slug => $definition) {
            $map[$slug] = Series::query()->updateOrCreate(
                ['slug' => $slug],
                [
                    'title' => $definition['title'],
                    'testament' => $definition['testament'],
                    'sort' => $definition['sort'],
                ],
            );
        }

        return $map;
    }

    private function uniqueEpisodeSlug(string $base, string $youtubeId): string
    {
        $slug = $base !== '' ? $base : 'episode-'.$youtubeId;
        $suffix = 2;

        while (Episode::withTrashed()->where('slug', $slug)->where('youtube_id', '!=', $youtubeId)->exists()) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    private function uniqueStorySlug(int $seriesId, string $base): string
    {
        $slug = $base;
        $suffix = 2;

        while (Story::withTrashed()->where('series_id', $seriesId)->where('slug', $slug)->exists()) {
            $slug = $base.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }

    private function extractVerseText(string $description): ?string
    {
        if (preg_match('/^(.+?\bNIrV\b.*)$/m', $description, $matches)) {
            return trim($matches[1]);
        }

        if (preg_match('/Full reference:\s*(.+?)\s*\(NIrV\)/iu', $description, $matches)) {
            return trim($matches[1]).' (NIrV)';
        }

        return null;
    }

    private function downloadThumbnailFromUrl(string $youtubeId, string $url): void
    {
        $relativePath = 'thumbnails/'.$youtubeId.'.jpg';

        try {
            $response = Http::timeout(20)->get($url);
            if (! $response->successful()) {
                return;
            }

            Storage::disk('public')->put($relativePath, $response->body());

            Episode::where('youtube_id', $youtubeId)->update([
                'thumbnail_path' => $relativePath,
            ]);
        } catch (\Throwable) {
            // Seeder tolerates missing thumbnails when offline.
        }
    }
}
