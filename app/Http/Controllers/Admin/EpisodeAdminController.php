<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Admin\Concerns\StoresPublicThumbnails;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreEpisodeRequest;
use App\Http\Requests\Admin\UpdateEpisodeRequest;
use App\Models\ContentRevision;
use App\Models\Episode;
use App\Models\Series;
use App\Models\Story;
use App\Services\Ingest\ContentRevisionApplicator;
use App\Support\QueuesShortThumbnailFetch;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class EpisodeAdminController extends Controller
{
    use StoresPublicThumbnails;

    public function index(): Response
    {
        $episodes = Episode::query()
            ->with('series:id,title')
            ->orderByDesc('updated_at')
            ->paginate(25)
            ->through(fn (Episode $episode) => [
                'id' => $episode->id,
                'title' => $episode->title,
                'slug' => $episode->slug,
                'status' => $episode->status,
                'source' => $episode->source,
                'videoType' => $episode->video_type,
                'seriesTitle' => $episode->series?->title,
                'updatedAt' => $episode->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Episodes/Index', [
            'episodes' => $episodes,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Episodes/Edit', [
            'episode' => null,
            'seriesOptions' => $this->seriesOptions(),
            'storyOptions' => $this->storyOptions(),
        ]);
    }

    public function store(StoreEpisodeRequest $request): RedirectResponse
    {
        $data = $request->validated();
        unset($data['thumbnail']);

        $episode = new Episode($data);
        $episode->status = 'draft';
        $episode->source = 'admin';
        $episode->published_at = null;
        $episode->thumbnail_path = $this->storeThumbnail(
            $request->file('thumbnail'),
            null,
        );
        $episode->save();

        QueuesShortThumbnailFetch::dispatchIfNeeded($episode->fresh());

        return redirect()->route('admin.episodes.edit', $episode)->with('status', 'Episode created as draft.');
    }

    public function edit(Episode $episode): Response
    {
        $pendingRevisions = ContentRevision::query()
            ->where('subject_type', $episode->getMorphClass())
            ->where('subject_id', $episode->id)
            ->where('status', 'pending')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (ContentRevision $revision) => [
                'id' => $revision->id,
                'createdAt' => $revision->created_at?->toIso8601String(),
                'diff' => ContentRevisionApplicator::diffForSubject($episode, $revision->payload),
            ]);

        return Inertia::render('Admin/Episodes/Edit', [
            'pendingRevisions' => $pendingRevisions,
            'episode' => [
                'id' => $episode->id,
                'title' => $episode->title,
                'slug' => $episode->slug,
                'video_type' => $episode->video_type,
                'youtube_id' => $episode->youtube_id,
                'bible_reference' => $episode->bible_reference,
                'age_range' => $episode->age_range,
                'summary' => $episode->summary,
                'series_id' => $episode->series_id,
                'story_id' => $episode->story_id,
                'verse_text' => $episode->verse_text,
                'story_text' => $episode->story_text,
                'prayer' => $episode->prayer,
                'seo_title' => $episode->seo_title,
                'seo_description' => $episode->seo_description,
                'status' => $episode->status,
                'published_public_at' => $episode->published_public_at?->format('Y-m-d\TH:i'),
                'published_for_members_at' => $episode->published_for_members_at?->format('Y-m-d\TH:i'),
                'thumbnail_url' => $episode->thumbnailUrl(),
            ],
            'seriesOptions' => $this->seriesOptions(),
            'storyOptions' => $this->storyOptions(),
        ]);
    }

    public function update(UpdateEpisodeRequest $request, Episode $episode): RedirectResponse
    {
        $data = $request->validated();
        unset($data['thumbnail']);

        $data['thumbnail_path'] = $this->storeThumbnail(
            $request->file('thumbnail'),
            $episode->thumbnail_path,
        );

        $episode->update($data);

        QueuesShortThumbnailFetch::dispatchIfNeeded($episode->fresh());

        return back()->with('status', 'Episode saved.');
    }

    public function destroy(Episode $episode): RedirectResponse
    {
        $episode->delete();

        return redirect()->route('admin.episodes.index')->with('status', 'Episode deleted.');
    }

    /**
     * @return list<array{id: int, title: string}>
     */
    private function seriesOptions(): array
    {
        return Series::query()->orderBy('sort')->orderBy('title')->get(['id', 'title'])->all();
    }

    /**
     * @return list<array{id: int, title: string}>
     */
    private function storyOptions(): array
    {
        return Story::query()->orderBy('title')->get(['id', 'title'])->all();
    }
}
