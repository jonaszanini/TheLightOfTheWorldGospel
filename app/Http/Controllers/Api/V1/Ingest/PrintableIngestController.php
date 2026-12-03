<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Printable;
use App\Models\PrintableFile;
use App\Services\Ingest\IngestFileStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PrintableIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request, IngestFileStorage $files): JsonResponse
    {
        $payload = $this->normalizeSiteJsonPayload($request);

        $pending = $this->startIdempotent($request, 'ingest:printables', 'POST /api/v1/ingest/printables', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = validator($payload, [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'summary' => ['nullable', 'string'],
            'age_range' => ['nullable', 'string', 'max:255'],
            'verse_text' => ['nullable', 'string'],
            'verse' => ['nullable', 'string'],
            'access' => ['required', Rule::in(['free', 'member', 'paid'])],
            'files' => ['nullable', 'array'],
            'files.*.label' => ['nullable', 'string', 'max:255'],
            'files.*.sort' => ['nullable', 'integer', 'min:0'],
            'files.*.reference' => ['nullable', 'array'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ])->validate();

        $printable = Printable::query()->where('slug', $validated['slug'])->first() ?? new Printable;

        if ($response = $this->rejectPublishedUpdate($printable)) {
            return $response;
        }

        DB::transaction(function () use ($validated, $printable, $request, $files): void {
            $printable->fill($this->forceDraftOnly([
                'slug' => $validated['slug'],
                'title' => $validated['title'],
                'summary' => $validated['summary'] ?? null,
                'age_range' => $validated['age_range'] ?? null,
                'verse_text' => $validated['verse_text'] ?? $validated['verse'] ?? null,
                'access' => $validated['access'],
            ]));
            $printable->save();

            if (isset($validated['files']) && is_array($validated['files'])) {
                $printable->files()->delete();

                foreach ($validated['files'] as $index => $fileMeta) {
                    $upload = $request->file('files.'.$index.'.file');
                    $asset = $upload
                        ? $files->storeUploadedFile($upload, IngestFileStorage::kindFromMime($upload->getMimeType() ?? 'application/pdf'))
                        : $files->attachReference($fileMeta['reference'] ?? $fileMeta, 'pdf');

                    PrintableFile::query()->create([
                        'printable_id' => $printable->id,
                        'media_asset_id' => $asset->id,
                        'sort' => $fileMeta['sort'] ?? $index,
                        'label' => $fileMeta['label'] ?? null,
                    ]);
                }
            }
        });

        $printable->refresh()->load('files');

        return $this->finish($pending, $printable, [
            'file_count' => $printable->files->count(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function normalizeSiteJsonPayload(Request $request): array
    {
        if ($request->isJson()) {
            return $request->json()->all();
        }

        return $request->all();
    }
}
