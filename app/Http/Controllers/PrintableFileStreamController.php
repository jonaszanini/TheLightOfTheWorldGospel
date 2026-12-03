<?php

namespace App\Http\Controllers;

use App\Models\Printable;
use App\Models\PrintableFile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PrintableFileStreamController extends Controller
{
    public function __invoke(Request $request, string $printable, int $file): StreamedResponse
    {
        if (! $request->hasValidSignature()) {
            abort(403);
        }

        $row = Printable::query()
            ->where('slug', $printable)
            ->firstOrFail();

        $printableFile = PrintableFile::query()
            ->where('printable_id', $row->id)
            ->whereKey($file)
            ->with('mediaAsset')
            ->firstOrFail();

        $asset = $printableFile->mediaAsset;
        if ($asset === null || $asset->disk !== 'local' || $asset->visibility !== 'private') {
            abort(404);
        }

        $downloadName = $printableFile->source_name ?: ($row->slug.'.pdf');

        return Storage::disk($asset->disk)->download($asset->path, $downloadName);
    }
}
