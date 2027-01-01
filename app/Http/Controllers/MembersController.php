<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use App\Support\I18n;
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
                'title' => $episode->translated('title'),
                'summary' => $episode->translated('summary'),
                'publishedForMembersAt' => $episode->published_for_members_at?->toIso8601String(),
            ]);

        return Inertia::render('Members/Index', [
            'message' => I18n::t('web.members.default_message'),
            'episodes' => $episodes,
        ]);
    }
}
