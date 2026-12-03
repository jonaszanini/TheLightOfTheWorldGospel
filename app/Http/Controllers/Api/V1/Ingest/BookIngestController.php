<?php

namespace App\Http\Controllers\Api\V1\Ingest;

use App\Http\Controllers\Api\V1\Ingest\Concerns\HandlesIngestWrites;
use App\Http\Controllers\Controller;
use App\Models\Book;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BookIngestController extends Controller
{
    use HandlesIngestWrites;

    public function store(Request $request): JsonResponse
    {
        $payload = $request->all();

        $pending = $this->startIdempotent($request, 'ingest:books', 'POST /api/v1/ingest/books', $payload);
        if ($pending instanceof JsonResponse) {
            return $pending;
        }

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'external_url' => ['required', 'url', 'max:2048'],
            'price_display' => ['nullable', 'string', 'max:255'],
            'sort' => ['nullable', 'integer', 'min:0'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
        ]);

        $book = Book::query()->where('slug', $validated['slug'])->first() ?? new Book;

        if ($book->exists && $book->status === 'published') {
            return $this->finishOrRevision($pending, $book, collect($validated)->except(['status'])->all());
        }

        $book->fill($this->forceDraftOnly($validated));
        $book->save();

        return $this->finish($pending, $book);
    }
}
