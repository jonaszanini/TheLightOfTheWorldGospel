<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Services\Ingest\PrintableSiteJsonParser;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PrintableIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, PrintableSiteJsonParser $parser): JsonResponse
    {
        $payload = $request->isJson() ? $request->json()->all() : $request->all();

        $pending = $this->startIdempotent($request, 'ingest:printables', 'POST /api/v1/ingest/printables', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $parsed = $parser->parse($payload);
        $attributes = $this->forceDraftOnly($parsed['attributes']);

        $printable = Printable::query()->where('slug', $attributes['slug'])->first() ?? new Printable;

        if ($printable->exists && $printable->status === 'published') {
            return $this->finishOrRevision($pending, $printable, [
                'printable' => $attributes,
                'files' => $parsed['files'],
            ], [
                'pending_file_uploads' => count($parsed['files']),
            ]);
        }

        DB::transaction(function () use ($attributes, $parsed, $printable): void {
            $printable->fill($attributes);
            $printable->save();

            $printable->files()->delete();

            foreach ($parsed['files'] as $fileMeta) {
                PrintableFile::query()->create(array_merge($fileMeta, [
                    'printable_id' => $printable->id,
                    'media_asset_id' => null,
                ]));
            }
        });

        $printable->refresh()->load('files');

        return $this->finish($pending, $printable, [
            'access' => $printable->access,
            'file_count' => $printable->files->count(),
            'files_pending_upload' => $printable->files->whereNull('media_asset_id')->count(),
        ]);
    }
}
