<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Production domain
    |--------------------------------------------------------------------------
    */

    'production_domain' => env('SITE_PRODUCTION_DOMAIN', 'thelightoftheworldgospel.com'),

    /*
    |--------------------------------------------------------------------------
    | YouTube channel URL
    |--------------------------------------------------------------------------
    |
    | Public header, home CTA, and footer link to the channel.
    |
    */

    'youtube_channel_url' => env('YOUTUBE_CHANNEL_URL', 'https://www.youtube.com/@TheLightOfTheWorldGospel'),

    'youtube_channel_id' => env('YOUTUBE_CHANNEL_ID', 'UChEGW6TEPglpSLyO7bwCPsA'),

    'canonical_url' => env('SITE_CANONICAL_URL', 'https://thelightoftheworldgospel.com'),

    'seed_youtube' => env('SITE_SEED_YOUTUBE', false),

];
