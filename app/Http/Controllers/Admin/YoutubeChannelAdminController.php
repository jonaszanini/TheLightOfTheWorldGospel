<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ImportYoutubeVideoRequest;
use App\Models\Episode;
use App\Services\Youtube\EpisodeThumbnailFetcher;
use App\Services\Youtube\RssFeedImporter;
use App\Services\Youtube\YoutubeSingleVideoImporter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class YoutubeChannelAdminController extends Controller
{
    public function index(EpisodeThumbnailFetcher $fetcher): Response
    {
        $episodes = Episode::query()
            ->with('series:id,title')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(30)
            ->through(fn (Episode $episode) => [
                'id' => $episode->id,
                'title' => $episode->title,
                'slug' => $episode->slug,
                'youtubeId' => $episode->youtube_id,
                'videoType' => $episode->video_type,
                'status' => $episode->status,
                'source' => $episode->source,
                'bibleReference' => $episode->bible_reference,
                'durationSeconds' => $episode->duration_seconds,
                'seriesTitle' => $episode->series?->title,
                'thumbnailUrl' => $episode->thumbnailUrl(),
                'publishedAt' => $episode->published_at?->toIso8601String(),
            ]);

        $missingThumbnails = Episode::query()
            ->whereNotNull('youtube_id')
            ->where('youtube_id', '!=', '')
            ->get()
            ->filter(fn (Episode $episode) => $fetcher->episodeNeedsFetch($episode))
            ->count();

        $stats = [
            'total' => Episode::query()->count(),
            'publishedEpisodes' => Episode::query()->where('status', 'published')->where('video_type', 'episode')->count(),
            'publishedShorts' => Episode::query()->where('status', 'published')->where('video_type', 'short')->count(),
            'drafts' => Episode::query()->where('status', 'draft')->count(),
            'missingThumbnails' => $missingThumbnails,
        ];

        return Inertia::render('Admin/Youtube/Index', [
            'channelUrl' => (string) config('site.youtube_channel_url'),
            'channelId' => (string) config('site.youtube_channel_id'),
            'stats' => $stats,
            'episodes' => $episodes,
        ]);
    }

    public function importUrl(
        ImportYoutubeVideoRequest $request,
        YoutubeSingleVideoImporter $importer,
    ): RedirectResponse {
        $validated = $request->validated();
        $videoType = ($validated['video_type'] ?? 'auto') === 'auto'
            ? null
            : (string) $validated['video_type'];
        $publishNow = (bool) ($validated['publish_now'] ?? false);

        try {
            $result = $importer->import(
                (string) $validated['youtube_url'],
                $publishNow,
                $videoType,
            );
        } catch (Throwable $exception) {
            return back()->withErrors([
                'youtube_url' => $exception->getMessage(),
            ]);
        }

        $episode = $result['episode'];
        $action = $result['created'] ? 'Added' : 'Updated';
        $state = $episode->status === 'published' ? 'published' : 'draft';

        return redirect()
            ->route('admin.youtube.index')
            ->with('status', "{$action} \"{$episode->title}\" as {$state}.");
    }

    public function syncFeed(Request $request, RssFeedImporter $importer): RedirectResponse
    {
        $startedAt = now()->subSeconds(2);
        $publishNew = $request->boolean('publish_new');

        try {
            $counts = $importer->importFromUrl($importer->defaultFeedUrl());
        } catch (Throwable $exception) {
            return back()->withErrors([
                'sync' => 'Could not sync YouTube RSS feed: '.$exception->getMessage(),
            ]);
        }

        if ($publishNew && $counts['created'] > 0) {
            $newDrafts = Episode::query()
                ->where('source', 'ingest')
                ->where('status', 'draft')
                ->where('created_at', '>=', $startedAt)
                ->get();

            foreach ($newDrafts as $episode) {
                $timestamp = $episode->published_at ?? now();
                $episode->update([
                    'status' => 'published',
                    'published_at' => $timestamp,
                    'published_public_at' => $timestamp,
                    'published_for_members_at' => $timestamp,
                ]);
            }
        }

        return back()->with(
            'status',
            sprintf(
                'Channel sync complete. Created: %d, updated: %d, skipped: %d.',
                $counts['created'],
                $counts['updated'],
                $counts['skipped'],
            ),
        );
    }

    public function fetchThumbnails(EpisodeThumbnailFetcher $fetcher): RedirectResponse
    {
        $episodes = Episode::query()
            ->whereNotNull('youtube_id')
            ->where('youtube_id', '!=', '')
            ->get();

        $fetched = 0;
        $failed = 0;

        foreach ($episodes as $episode) {
            if (! $fetcher->episodeNeedsFetch($episode)) {
                continue;
            }

            if ($fetcher->fetchForEpisode($episode)) {
                $fetched++;
            } else {
                $failed++;
            }
        }

        return back()->with(
            'status',
            sprintf('Thumbnails updated: %d downloaded, %d failed.', $fetched, $failed),
        );
    }
}
