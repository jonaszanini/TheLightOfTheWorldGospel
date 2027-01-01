<?php

namespace App\Http\Controllers;

use App\Support\I18n;
use Inertia\Response;

class PlayController extends Controller
{
    public function index(): Response
    {
        return $this->renderInertiaWithSeo('Play/Index', [], [
            'title' => I18n::t('web.seo.play_index_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.play_index_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play',
        ]);
    }

    public function goodShepherd(): Response
    {
        return $this->renderInertiaWithSeo('Play/GoodShepherd', [], [
            'title' => I18n::t('web.seo.play_good_shepherd_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.play_good_shepherd_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play/good-shepherd',
        ]);
    }

    public function boatOfPeace(): Response
    {
        return $this->renderInertiaWithSeo('Play/BoatOfPeace', [], [
            'title' => I18n::t('web.seo.play_boat_peace_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.play_boat_peace_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play/boat-of-peace',
        ]);
    }

    public function followTheStar(): Response
    {
        return $this->renderInertiaWithSeo('Play/FollowTheStar', [], [
            'title' => I18n::t('web.seo.play_follow_star_title', ['app' => config('app.name')]),
            'description' => I18n::t('web.seo.play_follow_star_description'),
            'canonical' => rtrim((string) config('site.canonical_url'), '/').'/play/follow-the-star',
        ]);
    }
}
