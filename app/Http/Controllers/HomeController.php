<?php

namespace App\Http\Controllers;

class HomeController extends Controller
{
    public function __invoke()
    {
        return $this->renderInertiaWithSeo('Home', [
            'youtubeChannelUrl' => (string) config('site.youtube_channel_url'),
        ], [
            'title' => 'The Light of the World, The Gospel Animated | Calm Bible Stories for Kids',
            'description' => 'Warm, calm 2D animated Bible stories for children ages 3 to 8. Made for US and Canadian parents, grandparents, homeschoolers, and Sunday School teachers.',
        ]);
    }
}
