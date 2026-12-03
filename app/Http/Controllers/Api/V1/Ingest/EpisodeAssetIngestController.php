<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class EpisodeAssetIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, string $slug, IngestFileStorage $files): JsonResponse
    {
        $payload = $request->all();
        $endpoint = 'POST /api/v1/ingest/episodes/'.$slug.'/assets';

        $pending = $this->startIdempotent($request, 'ingest:assets', $endpoint, $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $episode = Episode::query()->where('slug', $slug)->first();
        if ($episode === null) {
            throw ValidationException::withMessages(['slug' => 'Episode not found.']);
        }

        if ($episode->status === 'published') {
            return response()->json([
                'message' => 'Published content cannot be modified through ingest. Update as a new slug or unpublish in admin first.',
            ], Response::HTTP_CONFLICT);
        }

        $validated = $request->validate([
            'kind' => ['nullable', 'in:image,pdf,mp3,other'],
            'visibility' => ['nullable', 'in:public,private'],
            'reference' => ['nullable', 'array'],
        ]);

        $upload = $request->file('file');
        $kind = $validated['kind'] ?? 'other';
        $visibility = $validated['visibility'] ?? 'private';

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

        if ($kind === 'image' && $visibility === 'public') {
            $episode->thumbnail_path = $asset->path;
            $episode->save();
        }

        return $this->finish($pending, $asset, [
            'episode_slug' => $episode->slug,
        ]);
    }
}
