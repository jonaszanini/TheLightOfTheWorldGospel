<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreStoryRequest;
use App\Http\Requests\Admin\UpdateStoryRequest;
use App\Models\Series;
use App\Models\Story;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class StoryAdminController extends Controller
{
    public function index(): Response
    {
        $stories = Story::query()
            ->with('series:id,title,slug')
            ->orderByDesc('updated_at')
            ->paginate(25)
            ->through(fn (Story $story) => [
                'id' => $story->id,
                'title' => $story->title,
                'slug' => $story->slug,
                'status' => $story->status,
                'seriesTitle' => $story->series?->title,
                'updatedAt' => $story->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Stories/Index', [
            'stories' => $stories,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Stories/Edit', [
            'story' => null,
            'seriesOptions' => $this->seriesOptions(),
        ]);
    }

    public function store(StoreStoryRequest $request): RedirectResponse
    {
        $story = new Story($request->validated());
        $story->status = 'draft';
        $story->published_at = null;
        $story->save();

        return redirect()->route('admin.stories.edit', $story)->with('status', 'Story created as draft.');
    }

    public function edit(Story $story): Response
    {
        return Inertia::render('Admin/Stories/Edit', [
            'story' => [
                'id' => $story->id,
                'series_id' => $story->series_id,
                'title' => $story->title,
                'slug' => $story->slug,
                'bible_reference' => $story->bible_reference,
                'verse_text' => $story->verse_text,
                'body' => $story->body,
                'seo_title' => $story->seo_title,
                'seo_description' => $story->seo_description,
                'status' => $story->status,
            ],
            'seriesOptions' => $this->seriesOptions(),
        ]);
    }

    public function update(UpdateStoryRequest $request, Story $story): RedirectResponse
    {
        $story->update($request->validated());

        return back()->with('status', 'Story saved.');
    }

    public function destroy(Story $story): RedirectResponse
    {
        $story->delete();

        return redirect()->route('admin.stories.index')->with('status', 'Story deleted.');
    }

    /**
     * @return list<array{id: int, title: string}>
     */
    private function seriesOptions(): array
    {
        return Series::query()->orderBy('sort')->orderBy('title')->get(['id', 'title'])->all();
    }
}
