<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AudioTrack;
use App\Models\Episode;
use App\Models\Printable;
use App\Models\Story;
use Illuminate\Http\RedirectResponse;

class PublishController extends Controller
{
    public function publishEpisode(Episode $episode): RedirectResponse
    {
        $now = now();

        $episode->update([
            'status' => 'published',
            'published_at' => $episode->published_at ?? $now,
            'published_public_at' => $episode->published_public_at ?? $now,
        ]);

        return back()->with('status', 'Episode published.');
    }

    public function unpublishEpisode(Episode $episode): RedirectResponse
    {
        $episode->update([
            'status' => 'draft',
            'published_at' => null,
            'published_public_at' => null,
            'published_for_members_at' => null,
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

    public function publishPrintable(Printable $printable): RedirectResponse
    {
        $printable->update([
            'status' => 'published',
            'published_at' => $printable->published_at ?? now(),
        ]);

        return back()->with('status', 'Printable published.');
    }

    public function unpublishPrintable(Printable $printable): RedirectResponse
    {
        $printable->update([
            'status' => 'draft',
            'published_at' => null,
        ]);

        return back()->with('status', 'Printable moved back to draft.');
    }

    public function publishAudioTrack(AudioTrack $audioTrack): RedirectResponse
    {
        $audioTrack->update([
            'status' => 'published',
            'published_at' => $audioTrack->published_at ?? now(),
        ]);

        return back()->with('status', 'Audio track published.');
    }

    public function unpublishAudioTrack(AudioTrack $audioTrack): RedirectResponse
    {
        $audioTrack->update([
            'status' => 'draft',
            'published_at' => null,
        ]);

        return back()->with('status', 'Audio track moved back to draft.');
    }
}
