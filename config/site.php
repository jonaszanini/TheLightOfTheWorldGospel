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

    /*
    |--------------------------------------------------------------------------
    | Seasonal home hero art
    |--------------------------------------------------------------------------
    |
    | Nativity (christmas) shows Dec 1–25 inclusive in America/Toronto; all
    | other dates use storytime. Image files live under public/images/hero/.
    |
    */

    'seasonal_heroes' => [
        'christmas' => [
            'alt' => 'Mary and Joseph kneel beside baby Jesus in the manger on a starry night',
        ],
        'storytime' => [
            'alt' => 'Jesus sits on a rock telling a story to a family with children on a sunny hillside',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Local hero override (screenshots / dev only)
    |--------------------------------------------------------------------------
    */

    'seasonal_hero_override' => env('SEASONAL_HERO_OVERRIDE'),

    /*
    |--------------------------------------------------------------------------
    | Signed private media URLs (PDF / MP3)
    |--------------------------------------------------------------------------
    */

    'signed_media_ttl_minutes' => (int) env('SIGNED_MEDIA_TTL_MINUTES', 10),

];
