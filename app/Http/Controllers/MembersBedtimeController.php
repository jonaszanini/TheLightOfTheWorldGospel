<?php

namespace App\Http\Controllers;

use App\Models\AudioTrack;
use App\Models\User;
use App\Services\Audio\AudioTrackBackgroundStorage;
use App\Services\Entitlements\Entitlements;
use App\Support\I18n;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class MembersBedtimeController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();
        $entitlements = Entitlements::for($user);
        $canStream = $entitlements->canStreamBedtimeAudio();

        $tracks = [];
        if ($canStream) {
            $tracks = $this->streamableTracksQuery($user)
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
            'title' => I18n::t('web.seo.members_bedtime_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.members_bedtime_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/members/bedtime',
            'robots' => 'noindex, nofollow',
        ]);
    }

    /**
     * @return Builder<AudioTrack>
     */
    private function streamableTracksQuery(?User $user): Builder
    {
        return AudioTrack::query()->where(function (Builder $query) use ($user) {
            $query->published();
            if ($user?->isAdmin()) {
                $query->orWhere('status', 'draft');
            }
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function trackPayload(AudioTrack $track): array
    {
        return [
            'slug' => $track->slug,
            'title' => $track->translated('title'),
            'category' => $track->category ?? 'bedtime',
            'isDraft' => $track->status === 'draft',
            'durationSeconds' => $track->duration_seconds,
            'episodeSlug' => $track->episode?->slug,
            'backgroundDesktopUrl' => AudioTrackBackgroundStorage::publicUrlForAsset($track->backgroundDesktopAsset),
            'backgroundMobileUrl' => AudioTrackBackgroundStorage::publicUrlForAsset($track->backgroundMobileAsset),
        ];
    }
}
