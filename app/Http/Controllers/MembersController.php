<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use Inertia\Inertia;
use Inertia\Response;

class MembersController extends Controller
{
    public function index(): Response
    {
        $episodes = Episode::query()
            ->publishedForMembers()
            ->longForm()
            ->orderByDesc('published_for_members_at')
            ->limit(24)
            ->get()
            ->map(fn (Episode $episode) => [
                'slug' => $episode->slug,
                'title' => $episode->title,
                'summary' => $episode->summary,
                'publishedForMembersAt' => $episode->published_for_members_at?->toIso8601String(),
            ]);

        return Inertia::render('Members/Index', [
            'message' => 'The members area is growing. Early access episodes may appear here before the public site.',
            'episodes' => $episodes,
        ]);
    }
}
