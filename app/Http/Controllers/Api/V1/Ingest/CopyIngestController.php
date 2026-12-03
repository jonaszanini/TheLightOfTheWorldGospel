<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\EmailCopy;
use App\Models\LeadMagnet;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CopyIngestController extends Controller
{
    use HandlesIngestWrites;

    public function storeLeadMagnet(Request $request, IngestFileStorage $files): JsonResponse
    {
        $upload = $request->file('file');
        $payload = collect($request->except(['file']))->merge([
            'filename' => $upload?->getClientOriginalName(),
            'size' => $upload?->getSize(),
        ])->all();

        $pending = $this->startIdempotent($request, 'ingest:copy', 'POST /api/v1/ingest/lead-magnets', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'title' => ['required', 'string', 'max:255'],
            'summary' => ['nullable', 'string'],
            'body' => ['nullable', 'string'],
            'reference' => ['nullable', 'array'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ]);

        $leadMagnet = LeadMagnet::query()->where('slug', $validated['slug'])->first() ?? new LeadMagnet;

        if ($leadMagnet->exists && $leadMagnet->status === 'published') {
            return $this->finishOrRevision($pending, $leadMagnet, collect($validated)->except(['status'])->all());
        }

        $leadMagnet->fill($this->forceDraftOnly($validated));

        $upload = $request->file('file');
        if ($upload) {
            $asset = $files->storeUploadedFile($upload, IngestFileStorage::kindFromMime($upload->getMimeType() ?? 'application/pdf'));
            $leadMagnet->primary_asset_id = $asset->id;
        } elseif (! empty($validated['reference'])) {
            $asset = $files->attachReference($validated['reference'], 'pdf');
            $leadMagnet->primary_asset_id = $asset->id;
        }

        $leadMagnet->save();

        return $this->finish($pending, $leadMagnet);
    }

    public function storeEmailCopy(Request $request): JsonResponse
    {
        $payload = $request->all();

        $pending = $this->startIdempotent($request, 'ingest:copy', 'POST /api/v1/ingest/email-copies', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'subject' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ]);

        $emailCopy = EmailCopy::query()->where('slug', $validated['slug'])->first() ?? new EmailCopy;

        if ($emailCopy->exists && $emailCopy->status === 'published') {
            return $this->finishOrRevision($pending, $emailCopy, collect($validated)->except(['status'])->all());
        }

        $emailCopy->fill($this->forceDraftOnly($validated));
        $emailCopy->approved_at = null;
        $emailCopy->save();

        return $this->finish($pending, $emailCopy);
    }
}
