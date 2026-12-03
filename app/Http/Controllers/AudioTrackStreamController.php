<?php

namespace App\Http\Controllers;

use App\Models\AudioTrack;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AudioTrackStreamController extends Controller
{
    public function __invoke(Request $request, string $track): StreamedResponse
    {
        if (! $request->hasValidSignature()) {
            abort(403);
        }

        $row = AudioTrack::query()
            ->published()
            ->where('slug', $track)
            ->with('asset')
            ->firstOrFail();

        $asset = $row->asset;
        if ($asset === null || $asset->disk !== 'local') {
            abort(404);
        }

        return Storage::disk($asset->disk)->response($asset->path, $row->slug.'.mp3', [
            'Content-Type' => $asset->mime ?: 'audio/mpeg',
        ]);
    }
}
