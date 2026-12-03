<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Models\Series;
use App\Models\Story;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $draftEpisodes = Episode::query()
            ->where('status', 'draft')
            ->orderByDesc('updated_at')
            ->limit(20)
            ->get()
            ->map(fn (Episode $episode) => [
                'id' => $episode->id,
                'title' => $episode->title,
                'slug' => $episode->slug,
                'videoType' => $episode->video_type,
                'source' => $episode->source,
                'updatedAt' => $episode->updated_at?->toIso8601String(),
            ]);

        $draftStories = Story::query()
            ->where('status', 'draft')
            ->with('series:id,slug,title')
            ->orderByDesc('updated_at')
            ->limit(20)
            ->get()
            ->map(fn (Story $story) => [
                'id' => $story->id,
                'title' => $story->title,
                'slug' => $story->slug,
                'seriesTitle' => $story->series?->title,
                'seriesSlug' => $story->series?->slug,
                'source' => $story->source ?? 'admin',
                'updatedAt' => $story->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Dashboard', [
            'draftCounts' => [
                'episodes' => Episode::query()->where('status', 'draft')->count(),
                'stories' => Story::query()->where('status', 'draft')->count(),
                'series' => Series::query()->count(),
            ],
            'draftEpisodes' => $draftEpisodes,
            'draftStories' => $draftStories,
            'seriesTotal' => Series::query()->count(),
        ]);
    }
}
