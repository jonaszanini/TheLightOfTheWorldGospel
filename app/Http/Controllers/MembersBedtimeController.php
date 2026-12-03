<?php

namespace App\Http\Controllers;

use App\Models\AudioTrack;
use App\Services\Audio\AudioTrackBackgroundStorage;
use App\Services\Entitlements\Entitlements;
use Illuminate\Http\Request;

class MembersBedtimeController extends Controller
{
    public function __invoke(Request $request)
    {
        $entitlements = Entitlements::for($request->user());
        $canStream = $entitlements->canStreamBedtimeAudio();

        $tracks = [];
        if ($canStream) {
            $tracks = AudioTrack::query()
                ->published()
                ->with([
                    'episode:id,slug,title',
                    'backgroundDesktopAsset',
                    'backgroundMobileAsset',
                ])
                ->orderBy('sort')
                ->orderBy('title')
                ->get()
                ->map(fn (AudioTrack $track) => $this->trackPayload($track))
                ->all();
        }

        return $this->renderInertiaWithSeo('Members/Bedtime', [
            'canStream' => $canStream,
            'tracks' => $tracks,
            'subscriptionsLive' => (bool) config('membership.subscriptions_live'),
            'signedMediaTtlMinutes' => (int) config('site.signed_media_ttl_minutes', 10),
        ], [
            'title' => 'Bedtime audio | '.config('app.name'),
            'description' => 'Member bedtime and morning audio with optional sleep timer.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/members/bedtime',
            'robots' => 'noindex, nofollow',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function trackPayload(AudioTrack $track): array
    {
        return [
            'slug' => $track->slug,
            'title' => $track->title,
            'category' => $track->category ?? 'bedtime',
            'durationSeconds' => $track->duration_seconds,
            'episodeSlug' => $track->episode?->slug,
            'backgroundDesktopUrl' => AudioTrackBackgroundStorage::publicUrlForAsset($track->backgroundDesktopAsset),
            'backgroundMobileUrl' => AudioTrackBackgroundStorage::publicUrlForAsset($track->backgroundMobileAsset),
        ];
    }
}
