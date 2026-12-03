<?php

namespace App\Http\Controllers;

use App\Models\LeadMagnet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LeadMagnetDownloadController extends Controller
{
    public function __invoke(Request $request, string $slug): StreamedResponse
    {
        if (! $request->hasValidSignature()) {
            abort(403);
        }

        $leadMagnet = LeadMagnet::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->with('primaryAsset')
            ->firstOrFail();

        $asset = $leadMagnet->primaryAsset;

        if ($asset === null || $asset->disk !== 'local') {
            abort(404);
        }

        return Storage::disk($asset->disk)->download($asset->path, $leadMagnet->slug.'.pdf');
    }
}
