<?php

namespace App\Http\Controllers;

class BedtimeAudioTeaserController extends Controller
{
    public function __invoke()
    {
        return $this->renderInertiaWithSeo('BedtimeAudio/Teaser', [
            'subscriptionsLive' => (bool) config('membership.subscriptions_live'),
        ], [
            'title' => 'Bedtime audio for members | '.config('app.name'),
            'description' => 'Gentle narrated Bible stories with a parent-controlled sleep timer. Available with membership after the parental gate.',
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/bedtime-audio',
        ]);
    }
}
