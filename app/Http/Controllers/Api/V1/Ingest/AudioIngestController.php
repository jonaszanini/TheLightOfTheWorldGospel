<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\AudioTrack;
use App\Models\Episode;
use App\Models\MediaAsset;
use App\Services\Audio\AudioTrackBackgroundStorage;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AudioIngestController extends Controller
{
    use HandlesIngestWrites;

    public function __construct(private readonly AudioTrackBackgroundStorage $backgrounds) {}

    public function store(Request $request, IngestFileStorage $files): JsonResponse
    {
        $upload = $request->file('file');
        $payload = collect($request->except(['file', 'background_desktop', 'background_mobile']))->merge([
            'filename' => $upload?->getClientOriginalName(),
            'size' => $upload?->getSize(),
        ])->all();

        $pending = $this->startIdempotent($request, 'ingest:audio', 'POST /api/v1/ingest/audio', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'title' => ['required', 'string', 'max:255'],
            'duration_seconds' => ['nullable', 'integer', 'min:0'],
            'category' => ['nullable', Rule::in(['bedtime', 'morning'])],
            'episode_slug' => ['nullable', 'string', 'max:255'],
            'reference' => ['nullable', 'array'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
            'background_desktop' => ['nullable', 'image', 'max:10240'],
            'background_mobile' => ['nullable', 'image', 'max:10240'],
        ]);

        $track = AudioTrack::query()->where('slug', $validated['slug'])->first() ?? new AudioTrack;

        $attributes = [
            'slug' => $validated['slug'],
            'title' => $validated['title'],
            'duration_seconds' => $validated['duration_seconds'] ?? null,
            'category' => $validated['category'] ?? 'bedtime',
        ];

        if ($track->exists && $track->status === 'published') {
            return $this->finishOrRevision($pending, $track, $attributes);
        }

        $track->fill($this->forceDraftOnly($attributes));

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

        $desktop = $request->file('background_desktop');
        if ($desktop) {
            if ($track->background_desktop_asset_id !== null) {
                MediaAsset::query()->whereKey($track->background_desktop_asset_id)->delete();
            }
            $track->background_desktop_asset_id = $this->backgrounds->storeDesktop($desktop)->id;
        }

        $mobile = $request->file('background_mobile');
        if ($mobile) {
            if ($track->background_mobile_asset_id !== null) {
                MediaAsset::query()->whereKey($track->background_mobile_asset_id)->delete();
            }
            $track->background_mobile_asset_id = $this->backgrounds->storeMobile($mobile)->id;
        }

        $track->save();

        return $this->finish($pending, $track);
    }
}
