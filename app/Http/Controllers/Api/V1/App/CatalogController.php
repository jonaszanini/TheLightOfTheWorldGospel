<?php

namespace App\Http\Controllers\Api\V1\App;

use App\Http\Controllers\Api\V1\App\Concerns\BuildsAppPayloads;
use App\Http\Controllers\Controller;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    use BuildsAppPayloads;

    public function episodes(): JsonResponse
    {
        return response()->json([
            'episodes' => $this->publishedEpisodes(),
        ]);
    }

    public function stories(): JsonResponse
    {
        return response()->json([
            'stories' => $this->publishedStories(),
            'books' => $this->publishedBooks(),
        ]);
    }

    public function audio(Request $request, SignedPrivateMedia $signedPrivateMedia): JsonResponse
    {
        $user = $request->user('sanctum');

        return response()->json([
            'audioTracks' => $this->publishedAudioTracks($user, $signedPrivateMedia),
        ]);
    }

    public function printables(): JsonResponse
    {
        return response()->json([
            'printables' => $this->publishedPrintables(),
        ]);
    }
}
