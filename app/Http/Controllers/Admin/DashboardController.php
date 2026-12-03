<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContentRevision;
use App\Models\Episode;
use App\Models\Series;
use App\Models\Story;
use App\Services\Ingest\ContentRevisionApplicator;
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

        $pendingRevisions = ContentRevision::query()
            ->where('status', 'pending')
            ->with('subject')
            ->orderByDesc('created_at')
            ->limit(20)
            ->get()
            ->map(function (ContentRevision $revision) {
                $subject = $revision->subject;

                return [
                    'id' => $revision->id,
                    'subjectType' => class_basename($revision->subject_type),
                    'subjectId' => $subject?->getKey(),
                    'subjectTitle' => $subject?->getAttribute('title') ?? $subject?->getAttribute('slug'),
                    'subjectSlug' => $subject?->getAttribute('slug'),
                    'createdAt' => $revision->created_at?->toIso8601String(),
                    'diffCount' => $subject instanceof Episode
                        ? count(ContentRevisionApplicator::diffForSubject($subject, $revision->payload))
                        : 0,
                ];
            });

        return Inertia::render('Admin/Dashboard', [
            'pendingRevisions' => $pendingRevisions,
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
