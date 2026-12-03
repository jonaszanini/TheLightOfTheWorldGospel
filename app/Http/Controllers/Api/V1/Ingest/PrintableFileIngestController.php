<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\MediaAsset;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PrintableFileIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, string $slug, IngestFileStorage $files): JsonResponse
    {
        $name = (string) $request->input('name', '');
        $payload = [
            'slug' => $slug,
            'name' => $name,
            'filename' => $request->file('file')?->getClientOriginalName(),
            'size' => $request->file('file')?->getSize(),
        ];

        $endpoint = 'POST /api/v1/ingest/printables/'.$slug.'/files';
        $pending = $this->startIdempotent($request, 'ingest:printables', $endpoint, $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'file' => ['required', 'file', 'mimes:pdf', 'max:51200'],
        ]);

        $printable = Printable::query()->where('slug', $slug)->first();
        if ($printable === null) {
            throw ValidationException::withMessages(['slug' => 'Printable not found.']);
        }

        $printableFile = PrintableFile::query()
            ->where('printable_id', $printable->id)
            ->where('source_name', $name)
            ->first();

        if ($printableFile === null) {
            throw ValidationException::withMessages(['name' => 'No placeholder file row matches this name. Ingest site.json first.']);
        }

        $upload = $request->file('file');
        if ($upload === null) {
            throw ValidationException::withMessages(['file' => 'A PDF file is required.']);
        }

        if ($printableFile->media_asset_id !== null) {
            MediaAsset::query()->whereKey($printableFile->media_asset_id)->delete();
        }

        $asset = $files->storeUploadedFile($upload, 'pdf', 'private');
        $printableFile->media_asset_id = $asset->id;
        $printableFile->save();

        return $this->finish($pending, $printableFile, [
            'printable_slug' => $printable->slug,
            'source_name' => $printableFile->source_name,
            'media_asset_id' => $asset->id,
        ]);
    }
}
