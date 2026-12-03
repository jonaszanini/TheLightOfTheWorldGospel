<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Episode;
use App\Models\Story;
use Illuminate\Http\RedirectResponse;

class PublishController extends Controller
{
    public function publishEpisode(Episode $episode): RedirectResponse
    {
        $episode->update([
            'status' => 'published',
            'published_at' => now(),
        ]);

        return back()->with('status', 'Episode published.');
    }

    public function unpublishEpisode(Episode $episode): RedirectResponse
    {
        $episode->update([
            'status' => 'draft',
            'published_at' => null,
        ]);

        return back()->with('status', 'Episode moved back to draft.');
    }

    public function publishStory(Story $story): RedirectResponse
    {
        $story->update([
            'status' => 'published',
            'published_at' => now(),
        ]);

        return back()->with('status', 'Story published.');
    }

    public function unpublishStory(Story $story): RedirectResponse
    {
        $story->update([
            'status' => 'draft',
            'published_at' => null,
        ]);

        return back()->with('status', 'Story moved back to draft.');
    }
}
