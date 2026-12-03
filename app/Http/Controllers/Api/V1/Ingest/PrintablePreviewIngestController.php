<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Printable;
use App\Services\Printables\PrintablePreviewStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PrintablePreviewIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, string $slug, PrintablePreviewStorage $previews): JsonResponse
    {
        $payload = [
            'slug' => $slug,
            'filename' => $request->file('file')?->getClientOriginalName(),
            'size' => $request->file('file')?->getSize(),
        ];

        $endpoint = 'POST /api/v1/ingest/printables/'.$slug.'/previews';
        $pending = $this->startIdempotent($request, 'ingest:printables', $endpoint, $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $request->validate([
            'file' => ['required', 'file', 'mimes:jpeg,jpg,png,webp,gif', 'max:51200'],
        ]);

        $printable = Printable::query()->where('slug', $slug)->first();
        if ($printable === null) {
            throw ValidationException::withMessages(['slug' => 'Printable not found.']);
        }

        $upload = $request->file('file');
        if ($upload === null) {
            throw ValidationException::withMessages(['file' => 'An image file is required.']);
        }

        $preview = $previews->storeForPrintable($printable, $upload);

        return $this->finish($pending, $printable, [
            'printable_slug' => $printable->slug,
            'preview_id' => $preview->id,
            'sort' => $preview->sort,
            'status' => $printable->status,
        ]);
    }
}
