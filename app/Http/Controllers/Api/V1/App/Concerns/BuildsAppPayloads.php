<?php

namespace App\Http\Controllers\Api\V1\App\Concerns;

use App\Models\AudioTrack;
use App\Models\Book;
use App\Models\Episode;
use App\Models\Printable;
use App\Models\Story;
use App\Models\User;
use App\Services\Audio\AudioTrackBackgroundStorage;
use App\Services\Entitlements\Entitlements;
use App\Services\Printables\PrintablePreviewStorage;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

trait BuildsAppPayloads
{
    /**
     * @return array{launchFreeMode: bool, paywallEnabled: bool, launchFreeMonths: int}
     */
    protected function launchConfig(): array
    {
        return [
            'launchFreeMode' => true,
            'paywallEnabled' => false,
            'launchFreeMonths' => 4,
        ];
    }

    /**
     * @return array{id: int, name: string, email: string, authProvider: string, hasPassword: bool, hasGoogleLinked: bool}|null
     */
    protected function userPayload(?User $user): ?array
    {
        if ($user === null) {
            return null;
        }

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'authProvider' => $user->authProvider(),
            'hasPassword' => $user->hasPassword(),
            'hasGoogleLinked' => $user->hasGoogleLinked(),
        ];
    }

    /**
     * @return array{
     *     authenticated: bool,
     *     tier: string,
     *     hasActiveMembership: bool,
     *     launchFreeMode: bool,
     *     paywallEnabled: bool
     * }
     */
    protected function entitlementsPayload(?User $user): array
    {
        $entitlements = Entitlements::for($user);
        $hasActiveMembership = $entitlements->hasActiveMembership();
        $launch = $this->launchConfig();

        $tier = 'free';
        if ($user !== null && $hasActiveMembership) {
            $tier = ($user->isAdmin() && ! $user->subscribed('default'))
                ? 'lifetime_pass'
                : 'subscriber';
        }

        return [
            'authenticated' => $user !== null,
            'tier' => $tier,
            'hasActiveMembership' => $hasActiveMembership,
            'launchFreeMode' => $launch['launchFreeMode'],
            'paywallEnabled' => $launch['paywallEnabled'],
        ];
    }

    /**
     * @return list<array<string, mixed>>
     */
    protected function publishedEpisodes(): array
    {
        return Episode::query()
            ->published()
            ->with(['series', 'story'])
            ->orderByDesc('published_at')
            ->get()
            ->map(fn (Episode $episode): array => [
                'slug' => $episode->slug,
                'title' => $episode->title,
                'youtube_id' => $episode->youtube_id,
                'summary' => $episode->summary,
                'scripture' => $episode->bible_reference,
                'verse_text' => $episode->verse_text,
                'duration' => $this->formatDuration($episode->duration_seconds),
                'duration_seconds' => $episode->duration_seconds,
                'category' => $episode->series?->title ?? ($episode->video_type === 'short' ? 'Short' : 'Bible Story'),
                'video_type' => $episode->video_type,
                'wonder_question' => $this->firstWonderQuestion($episode->parent_questions),
                'parent_questions' => is_array($episode->parent_questions) ? array_values($episode->parent_questions) : [],
                'thumbnail_url' => $episode->thumbnailUrl(),
                'published_at' => $episode->published_at?->toIso8601String(),
                'tier' => 'free',
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    protected function publishedStories(): array
    {
        return Story::query()
            ->published()
            ->with(['series', 'episode:id,story_id,slug'])
            ->orderByDesc('published_at')
            ->get()
            ->map(function (Story $story): array {
                $plainBody = trim(preg_replace('/\s+/', ' ', strip_tags((string) $story->body)) ?? '');
                $excerpt = $plainBody !== '' ? Str::limit($plainBody, 240) : null;
                $summary = $story->seo_description ?: ($plainBody !== '' ? Str::limit($plainBody, 180) : null);

                return [
                    'slug' => $story->slug,
                    'title' => $story->title,
                    'scripture' => $story->bible_reference,
                    'verse_text' => $story->verse_text,
                    'summary' => $summary,
                    'excerpt' => $excerpt,
                    'body' => $story->body,
                    'book_slug' => $story->series?->slug,
                    'book_title' => $story->series?->title,
                    'testament' => $story->series?->testament,
                    'episode_slug' => $story->episode?->slug,
                    'published_at' => $story->published_at?->toIso8601String(),
                    'tier' => 'free',
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    protected function publishedBooks(): array
    {
        return Book::query()
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->with('coverAsset')
            ->orderBy('sort')
            ->orderByDesc('published_at')
            ->get()
            ->map(function (Book $book): array {
                $coverUrl = null;
                if ($book->coverAsset !== null
                    && $book->coverAsset->disk === 'public'
                    && $book->coverAsset->visibility === 'public') {
                    $normalized = str_replace(DIRECTORY_SEPARATOR, '/', ltrim($book->coverAsset->path, '/'));
                    $coverUrl = Storage::disk('public')->url($normalized);
                }

                return [
                    'slug' => $book->slug,
                    'title' => $book->title,
                    'subtitle' => $book->subtitle,
                    'description' => $book->description,
                    'cover_url' => $coverUrl,
                    'external_url' => $book->external_url,
                    'price_display' => $book->price_display,
                    'tier' => 'free',
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    protected function publishedAudioTracks(?User $user, SignedPrivateMedia $signedPrivateMedia): array
    {
        $canStream = Entitlements::for($user)->canStreamBedtimeAudio();

        return AudioTrack::query()
            ->published()
            ->with([
                'episode:id,slug,title,summary',
                'backgroundDesktopAsset',
                'backgroundMobileAsset',
            ])
            ->orderBy('sort')
            ->orderBy('title')
            ->get()
            ->map(function (AudioTrack $track) use ($canStream, $signedPrivateMedia): array {
                $streamUrl = null;
                if ($canStream && $track->asset_id !== null) {
                    $streamUrl = $signedPrivateMedia->temporaryRoute('members.bedtime.stream', [
                        'track' => $track->slug,
                    ]);
                }

                $category = $track->category ?? 'bedtime';

                return [
                    'slug' => $track->slug,
                    'title' => $track->title,
                    'duration' => $this->formatDuration($track->duration_seconds),
                    'duration_seconds' => $track->duration_seconds,
                    'description' => $track->episode?->summary
                        ?? sprintf('Calm %s Bible audio for children.', $category),
                    'category' => $category,
                    'episode_slug' => $track->episode?->slug,
                    'background_desktop_url' => AudioTrackBackgroundStorage::publicUrlForAsset($track->backgroundDesktopAsset),
                    'background_mobile_url' => AudioTrackBackgroundStorage::publicUrlForAsset($track->backgroundMobileAsset),
                    'tier' => 'subscriber',
                    'stream_url' => $streamUrl,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    protected function publishedPrintables(): array
    {
        return Printable::query()
            ->published()
            ->with(['episode:id,slug,title', 'previews.mediaAsset'])
            ->orderByDesc('published_at')
            ->get()
            ->map(function (Printable $printable): array {
                $previewUrl = null;
                $firstPreview = $printable->previews->first();
                if ($firstPreview?->mediaAsset !== null) {
                    $previewUrl = PrintablePreviewStorage::publicUrlForPath($firstPreview->mediaAsset->path);
                }

                return [
                    'slug' => $printable->slug,
                    'title' => $printable->title,
                    'description' => $printable->summary ?? $printable->description,
                    'summary' => $printable->summary,
                    'preview_url' => $previewUrl,
                    'category' => $printable->printable_type ?? 'activity_pack',
                    'age_range' => $printable->age_range,
                    'scripture' => $printable->verse_reference,
                    'episode_slug' => $printable->episode?->slug,
                    'access' => $printable->access,
                    'tier' => $printable->access === 'free' ? 'free' : 'subscriber',
                ];
            })
            ->values()
            ->all();
    }

    protected function formatDuration(?int $seconds): ?string
    {
        if ($seconds === null || $seconds < 0) {
            return null;
        }

        $minutes = intdiv($seconds, 60);
        $remaining = $seconds % 60;

        return sprintf('%d:%02d', $minutes, $remaining);
    }

    protected function firstWonderQuestion(mixed $parentQuestions): ?string
    {
        if (! is_array($parentQuestions) || $parentQuestions === []) {
            return null;
        }

        $first = reset($parentQuestions);

        return is_string($first) && trim($first) !== '' ? trim($first) : null;
    }
}
