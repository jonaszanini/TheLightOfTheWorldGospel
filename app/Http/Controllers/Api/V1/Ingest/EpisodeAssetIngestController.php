<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class EpisodeAssetIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, string $slug, IngestFileStorage $files): JsonResponse
    {
        $upload = $request->file('file');
        $payload = [
            'slug' => $slug,
            'visibility' => $request->input('visibility'),
            'kind' => $request->input('kind'),
            'filename' => $upload?->getClientOriginalName(),
            'size' => $upload?->getSize(),
        ];
        $endpoint = 'POST /api/v1/ingest/episodes/'.$slug.'/assets';

        $pending = $this->startIdempotent($request, 'ingest:assets', $endpoint, $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $episode = Episode::query()->where('slug', $slug)->first();
        if ($episode === null) {
            throw ValidationException::withMessages(['slug' => 'Episode not found.']);
        }

        $validated = $request->validate([
            'kind' => ['nullable', 'in:image,pdf,mp3,other'],
            'visibility' => ['nullable', 'in:public,private'],
            'reference' => ['nullable', 'array'],
        ]);

        $requestedVisibility = $validated['visibility'] ?? 'private';

        if ($episode->status === 'published') {
            return $this->finishOrRevision($pending, $episode, [
                'asset' => [
                    'visibility' => $requestedVisibility,
                    'kind' => $validated['kind'] ?? null,
                    'filename' => $upload?->getClientOriginalName(),
                ],
            ]);
        }

        $kind = $validated['kind'] ?? 'other';
        $visibility = $requestedVisibility;

        if ($upload) {
            $kind = IngestFileStorage::kindFromMime($upload->getMimeType() ?? 'application/octet-stream');
            $asset = $files->storeUploadedFile($upload, $kind, $visibility);
        } elseif (! empty($validated['reference'])) {
            $asset = $files->attachReference($validated['reference'], $kind, $visibility);
        } else {
            throw ValidationException::withMessages(['file' => 'A file upload or reference is required.']);
        }

        $asset->owner()->associate($episode);
        $asset->save();

        if ($kind === 'image' && $asset->visibility === 'public') {
            $episode->thumbnail_path = $asset->path;
            $episode->save();
        }

        return $this->finish($pending, $asset, [
            'episode_slug' => $episode->slug,
            'visibility' => $asset->visibility,
        ]);
    }
}
