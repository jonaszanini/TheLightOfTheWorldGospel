<?php

namespace App\Http\Controllers;

use App\Models\Printable;
use App\Models\PrintableFile;
use App\Services\Entitlements\Entitlements;
use App\Services\Security\SignedPrivateMedia;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PrintableDownloadController extends Controller
{
    public function __invoke(
        Request $request,
        Printable $printable,
        PrintableFile $file,
        SignedPrivateMedia $signedPrivateMedia,
    ): RedirectResponse {
        if ($file->printable_id !== $printable->id || $file->media_asset_id === null) {
            abort(404);
        }

        $entitlements = Entitlements::for($request->user());
        if (! $entitlements->canDownloadPrintable($printable)) {
            abort(403);
        }

        $url = $signedPrivateMedia->temporaryRoute('printables.files.stream', [
            'printable' => $printable->slug,
            'file' => $file->id,
        ]);

        return redirect()->away($url);
    }
}
