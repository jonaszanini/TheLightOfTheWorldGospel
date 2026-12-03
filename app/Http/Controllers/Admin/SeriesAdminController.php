<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSeriesRequest;
use App\Http\Requests\Admin\UpdateSeriesRequest;
use App\Models\Series;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class SeriesAdminController extends Controller
{
    public function index(): Response
    {
        $series = Series::query()
            ->orderBy('sort')
            ->orderBy('title')
            ->paginate(25)
            ->through(fn (Series $item) => [
                'id' => $item->id,
                'title' => $item->title,
                'slug' => $item->slug,
                'testament' => $item->testament,
                'sort' => $item->sort,
                'updatedAt' => $item->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Series/Index', [
            'series' => $series,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Series/Edit', [
            'seriesItem' => null,
        ]);
    }

    public function store(StoreSeriesRequest $request): RedirectResponse
    {
        $series = Series::query()->create($request->validated());

        return redirect()->route('admin.series.edit', $series)->with('status', 'Series saved.');
    }

    public function edit(Series $series): Response
    {
        return Inertia::render('Admin/Series/Edit', [
            'seriesItem' => [
                'id' => $series->id,
                'slug' => $series->slug,
                'title' => $series->title,
                'testament' => $series->testament,
                'sort' => $series->sort,
                'description' => $series->description,
            ],
        ]);
    }

    public function update(UpdateSeriesRequest $request, Series $series): RedirectResponse
    {
        $series->update($request->validated());

        return back()->with('status', 'Series saved.');
    }

    public function destroy(Series $series): RedirectResponse
    {
        $series->delete();

        return redirect()->route('admin.series.index')->with('status', 'Series deleted.');
    }
}
