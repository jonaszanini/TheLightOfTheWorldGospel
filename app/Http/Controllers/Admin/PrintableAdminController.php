<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Models\Printable;
use App\Services\Printables\PrintablePreviewStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PrintableAdminController extends Controller
{
    public function index(): Response
    {
        $printables = Printable::query()
            ->orderByDesc('updated_at')
            ->paginate(25)
            ->through(fn (Printable $printable) => [
                'id' => $printable->id,
                'title' => $printable->title,
                'slug' => $printable->slug,
                'status' => $printable->status,
                'access' => $printable->access,
                'updatedAt' => $printable->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Printables/Index', [
            'printables' => $printables,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Printables/Edit', [
            'printable' => null,
            'episodeOptions' => $this->episodeOptions(),
            'previews' => [],
            'files' => [],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'unique:printables,slug'],
            'summary' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'age_range' => ['nullable', 'string', 'max:255'],
            'verse_text' => ['nullable', 'string'],
            'verse_reference' => ['nullable', 'string', 'max:255'],
            'verse_notice' => ['nullable', 'string'],
            'access' => ['required', Rule::in(['free', 'member', 'paid'])],
            'episode_id' => ['nullable', 'integer', 'exists:episodes,id'],
        ]);

        $printable = new Printable($data);
        $printable->status = 'draft';
        $printable->published_at = null;
        $printable->save();

        return redirect()->route('admin.printables.edit', $printable)->with('status', 'Printable created as draft.');
    }

    public function edit(Printable $printable): Response
    {
        $printable->load(['previews.mediaAsset', 'files.mediaAsset', 'episode:id,title,slug']);

        return Inertia::render('Admin/Printables/Edit', [
            'printable' => [
                'id' => $printable->id,
                'title' => $printable->title,
                'slug' => $printable->slug,
                'summary' => $printable->summary,
                'description' => $printable->description,
                'age_range' => $printable->age_range,
                'verse_text' => $printable->verse_text,
                'verse_reference' => $printable->verse_reference,
                'verse_notice' => $printable->verse_notice,
                'access' => $printable->access,
                'episode_id' => $printable->episode_id,
                'status' => $printable->status,
            ],
            'episodeOptions' => $this->episodeOptions(),
            'previews' => $printable->previews->map(fn ($preview) => [
                'id' => $preview->id,
                'sort' => $preview->sort,
                'url' => PrintablePreviewStorage::publicUrlForPath($preview->mediaAsset?->path),
            ]),
            'files' => $printable->files->map(fn ($file) => [
                'id' => $file->id,
                'label' => $file->label ?: $file->source_name,
                'pages' => $file->pages,
                'hasAsset' => $file->media_asset_id !== null,
            ]),
        ]);
    }

    public function update(Request $request, Printable $printable): RedirectResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', Rule::unique('printables', 'slug')->ignore($printable->id)],
            'summary' => ['nullable', 'string'],
            'description' => ['nullable', 'string'],
            'age_range' => ['nullable', 'string', 'max:255'],
            'verse_text' => ['nullable', 'string'],
            'verse_reference' => ['nullable', 'string', 'max:255'],
            'verse_notice' => ['nullable', 'string'],
            'access' => ['required', Rule::in(['free', 'member', 'paid'])],
            'episode_id' => ['nullable', 'integer', 'exists:episodes,id'],
        ]);

        $previousSlug = $printable->slug;
        $printable->update($data);

        if ($printable->slug !== $previousSlug) {
            return redirect()
                ->route('admin.printables.edit', $printable)
                ->with('status', 'Printable saved.');
        }

        return back()->with('status', 'Printable saved.');
    }

    public function storePreview(
        Request $request,
        Printable $printable,
        PrintablePreviewStorage $previews,
    ): RedirectResponse {
        $request->validate([
            'file' => ['required', 'file', 'mimes:jpeg,jpg,png,webp,gif', 'max:51200'],
        ]);

        $file = $request->file('file');
        if ($file !== null) {
            $previews->storeForPrintable($printable, $file);
        }

        return back()->with('status', 'Preview image added.');
    }

    /**
     * @return list<array{value: int, label: string}>
     */
    private function episodeOptions(): array
    {
        return Episode::query()
            ->orderByDesc('published_at')
            ->limit(200)
            ->get(['id', 'title', 'slug'])
            ->map(fn (Episode $episode) => [
                'value' => $episode->id,
                'label' => $episode->title.' ('.$episode->slug.')',
            ])
            ->all();
    }
}
