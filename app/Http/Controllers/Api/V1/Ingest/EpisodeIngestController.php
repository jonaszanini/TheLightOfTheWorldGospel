<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Models\Series;
use App\Support\QueuesShortThumbnailFetch;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class EpisodeIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request): JsonResponse
    {
        $payload = $request->all();

        $pending = $this->startIdempotent($request, 'ingest:episodes', 'POST /api/v1/ingest/episodes', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'title' => ['required', 'string', 'max:255'],
            'youtube_id' => ['nullable', 'string', 'max:64'],
            'summary' => ['nullable', 'string'],
            'story_text' => ['nullable', 'string'],
            'bible_reference' => ['nullable', 'string', 'max:255'],
            'verse_text' => ['nullable', 'string'],
            'prayer' => ['nullable', 'string'],
            'parent_questions' => ['nullable', 'array'],
            'duration_seconds' => ['nullable', 'integer', 'min:0'],
            'video_type' => ['nullable', Rule::in(['episode', 'short'])],
            'age_range' => ['nullable', 'string', 'max:255'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string'],
            'series_slug' => ['nullable', 'string', 'max:255'],
            'external_id' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ]);

        $episode = Episode::query()
            ->where(function ($query) use ($validated): void {
                $query->where('slug', $validated['slug']);

                if (! empty($validated['youtube_id'])) {
                    $query->orWhere('youtube_id', $validated['youtube_id']);
                }

                if (! empty($validated['external_id'])) {
                    $query->orWhere('youtube_id', $validated['external_id']);
                }
            })
            ->first() ?? new Episode;

        $attributes = collect($validated)->except(['series_slug', 'external_id', 'status'])->all();
        $attributes['youtube_id'] = $validated['youtube_id'] ?? $validated['external_id'] ?? $episode->youtube_id;

        if (! empty($validated['series_slug'])) {
            $seriesId = Series::query()->where('slug', $validated['series_slug'])->value('id');
            if ($seriesId === null) {
                throw ValidationException::withMessages(['series_slug' => 'Unknown series slug.']);
            }
            $attributes['series_id'] = $seriesId;
        }

        if ($episode->exists && $episode->status === 'published') {
            return $this->finishOrRevision($pending, $episode, $attributes);
        }

        $attributes = $this->forceDraftOnly($attributes);
        $attributes['source'] = 'ingest';

        $episode->fill($attributes);
        $episode->save();

        QueuesShortThumbnailFetch::dispatchIfNeeded($episode->fresh());

        return $this->finish($pending, $episode);
    }
}
