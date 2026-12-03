<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\AudioTrack;
use App\Models\Episode;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AudioIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, IngestFileStorage $files): JsonResponse
    {
        $payload = $request->all();

        $pending = $this->startIdempotent($request, 'ingest:audio', 'POST /api/v1/ingest/audio', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'title' => ['required', 'string', 'max:255'],
            'duration_seconds' => ['nullable', 'integer', 'min:0'],
            'episode_slug' => ['nullable', 'string', 'max:255'],
            'reference' => ['nullable', 'array'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ]);

        $track = AudioTrack::query()->where('slug', $validated['slug'])->first() ?? new AudioTrack;

        if ($response = $this->rejectPublishedUpdate($track)) {
            return $response;
        }

        $track->fill($this->forceDraftOnly([
            'slug' => $validated['slug'],
            'title' => $validated['title'],
            'duration_seconds' => $validated['duration_seconds'] ?? null,
        ]));

        if (! empty($validated['episode_slug'])) {
            $episodeId = Episode::query()->where('slug', $validated['episode_slug'])->value('id');
            $track->episode_id = $episodeId;
        }

        $upload = $request->file('file');
        if ($upload) {
            $asset = $files->storeUploadedFile($upload, 'mp3');
            $track->asset_id = $asset->id;
        } elseif (! empty($validated['reference'])) {
            $asset = $files->attachReference($validated['reference'], 'mp3');
            $track->asset_id = $asset->id;
        }

        $track->save();

        return $this->finish($pending, $track);
    }
}
