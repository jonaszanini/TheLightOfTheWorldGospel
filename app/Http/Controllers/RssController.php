<?php

namespace App\Http\Controllers;

use App\Models\Episode;
use Illuminate\Http\Response;

class RssController extends Controller
{
    public function __invoke(): Response
    {
        $canonical = rtrim((string) config('site.canonical_url'), '/');

        $episodes = Episode::query()
            ->published()
            ->where('video_type', 'episode')
            ->orderByDesc('published_at')
            ->get();

        return response()
            ->view('rss', [
                'canonical' => $canonical,
                'episodes' => $episodes,
                'siteName' => config('app.name'),
                'siteDescription' => config('app.description'),
            ])
            ->header('Content-Type', 'application/rss+xml; charset=UTF-8');
    }
}
