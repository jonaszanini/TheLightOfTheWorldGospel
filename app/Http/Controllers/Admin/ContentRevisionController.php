<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContentRevision;
use App\Services\Ingest\ContentRevisionApplicator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class ContentRevisionController extends Controller
{
    public function apply(ContentRevision $revision): RedirectResponse
    {
        abort_unless($revision->status === 'pending', 404);

        DB::transaction(function () use ($revision): void {
            $subject = $revision->subject;
            abort_if($subject === null, 404);

            ContentRevisionApplicator::apply($subject, $revision->payload);
            $revision->update(['status' => 'applied']);
        });

        return back()->with('status', 'Revision applied.');
    }

    public function discard(ContentRevision $revision): RedirectResponse
    {
        abort_unless($revision->status === 'pending', 404);

        $revision->update(['status' => 'discarded']);

        return back()->with('status', 'Revision discarded.');
    }
}
