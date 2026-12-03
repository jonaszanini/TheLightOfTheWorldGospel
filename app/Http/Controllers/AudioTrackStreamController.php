<?php

namespace App\Http\Controllers;

use App\Models\AudioTrack;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AudioTrackStreamController extends Controller
{
    public function __invoke(Request $request, string $track): BinaryFileResponse
    {
        if (! $request->hasValidSignature()) {
            abort(403);
        }

        $row = AudioTrack::query()
            ->where('slug', $track)
            ->with('asset')
            ->firstOrFail();

        if ($row->status !== 'draft' && ($row->status !== 'published' || $row->published_at === null || $row->published_at->isFuture())) {
            abort(404);
        }

        $asset = $row->asset;
        if ($asset === null || $asset->disk !== 'local') {
            abort(404);
        }

        $fullPath = Storage::disk($asset->disk)->path($asset->path);
        if (! is_file($fullPath)) {
            abort(404);
        }

        return response()->file($fullPath, [
            'Content-Type' => $asset->mime ?: 'audio/mpeg',
            'Accept-Ranges' => 'bytes',
            'Content-Disposition' => 'inline; filename="'.$row->slug.'.mp3"',
        ]);
    }
}
