<?php

namespace App\Http\Controllers;

use App\Models\AudioTrack;
use App\Services\Entitlements\Entitlements;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BedtimeAudioPlaybackController extends Controller
{
    public function __invoke(
        Request $request,
        AudioTrack $track,
        SignedPrivateMedia $signedPrivateMedia,
    ): JsonResponse {
        if (! $this->canPreviewTrack($request, $track)) {
            abort(404);
        }

        if (! Entitlements::for($request->user())->canStreamBedtimeAudio()) {
            abort(403);
        }

        if ($track->asset_id === null) {
            abort(404);
        }

        return response()->json([
            'url' => $signedPrivateMedia->temporaryRoute('members.bedtime.stream', [
                'track' => $track->slug,
            ]),
            'expiresInMinutes' => $signedPrivateMedia->ttlMinutes(),
        ]);
    }

    private function canPreviewTrack(Request $request, AudioTrack $track): bool
    {
        if ($track->status === 'published'
            && $track->published_at !== null
            && $track->published_at->isPast()) {
            return true;
        }

        return $request->user()?->isAdmin() === true && $track->status === 'draft';
    }
}
