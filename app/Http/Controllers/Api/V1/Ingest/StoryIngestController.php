<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Series;
use App\Models\Story;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class StoryIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request): JsonResponse
    {
        $payload = $request->all();

        $pending = $this->startIdempotent($request, 'ingest:stories', 'POST /api/v1/ingest/stories', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'title' => ['required', 'string', 'max:255'],
            'series_slug' => ['required', 'string', 'max:255'],
            'bible_reference' => ['nullable', 'string', 'max:255'],
            'verse_text' => ['nullable', 'string'],
            'body' => ['nullable', 'string'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ]);

        $seriesId = Series::query()->where('slug', $validated['series_slug'])->value('id');
        if ($seriesId === null) {
            throw ValidationException::withMessages(['series_slug' => 'Unknown series slug.']);
        }

        $story = Story::query()
            ->where('slug', $validated['slug'])
            ->first() ?? new Story;

        $attributes = collect($validated)->except(['series_slug', 'status'])->all();
        $attributes['series_id'] = $seriesId;

        if ($story->exists && $story->status === 'published') {
            return $this->finishOrRevision($pending, $story, $attributes);
        }

        $story->fill($this->forceDraftOnly($validated));
        $story->series_id = $seriesId;
        $story->source = 'ingest';
        $story->save();

        return $this->finish($pending, $story);
    }
}
