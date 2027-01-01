<?php

namespace App\Http\Controllers;

use App\Support\I18n;

class BedtimeAudioTeaserController extends Controller
{
    public function __invoke()
    {
        return $this->renderInertiaWithSeo('BedtimeAudio/Teaser', [
            'subscriptionsLive' => (bool) config('membership.subscriptions_live'),
        ], [
            'title' => I18n::t('web.seo.bedtime_teaser_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.bedtime_teaser_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/bedtime-audio',
        ]);
    }
}
