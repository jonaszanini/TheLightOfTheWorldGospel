<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\LinkInBioLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LinkIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request): JsonResponse
    {
        $payload = $request->all();

        $pending = $this->startIdempotent($request, 'ingest:links', 'POST /api/v1/ingest/links', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'label' => ['required', 'string', 'max:255'],
            'url' => ['required', 'url', 'starts_with:https://', 'max:2048'],
            'sort' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['prohibited'],
            'icon' => ['nullable', 'string', 'max:255'],
            'external_id' => ['nullable', 'string', 'max:255'],
        ]);

        $link = LinkInBioLink::query()
            ->when(
                ! empty($validated['external_id']),
                fn ($q) => $q->where('external_id', $validated['external_id']),
                fn ($q) => $q->where('url', $validated['url'])
            )
            ->first() ?? new LinkInBioLink;

        $link->fill([
            'label' => $validated['label'],
            'url' => $validated['url'],
            'sort' => $validated['sort'] ?? 0,
            'is_active' => false,
            'icon' => $validated['icon'] ?? null,
            'external_id' => $validated['external_id'] ?? $link->external_id,
        ]);
        $link->save();

        return $this->finish($pending, $link, [
            'is_active' => false,
        ]);
    }
}
