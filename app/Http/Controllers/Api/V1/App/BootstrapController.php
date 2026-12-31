<?php

namespace App\Http\Controllers\Api\V1\App;

use App\Http\Controllers\Api\V1\App\Concerns\BuildsAppPayloads;
use App\Http\Controllers\Controller;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BootstrapController extends Controller
{
    use BuildsAppPayloads;

    public function __invoke(Request $request, SignedPrivateMedia $signedPrivateMedia): JsonResponse
    {
        $user = $request->user('sanctum');

        $googleEnabled = config('services.google_auth.enabled') === true;

        return response()->json([
            'launchConfig' => $this->launchConfig(),
            'googleAuth' => [
                'enabled' => $googleEnabled,
                'webClientId' => $googleEnabled ? (config('services.google_auth.web_client_id') ?: null) : null,
            ],
            'user' => $this->userPayload($user),
            'entitlements' => $this->entitlementsPayload($user),
            'catalog' => [
                'episodes' => $this->publishedEpisodes(),
                'stories' => $this->publishedStories(),
                'audioTracks' => $this->publishedAudioTracks($user, $signedPrivateMedia),
                'printables' => $this->publishedPrintables(),
            ],
        ]);
    }
}
