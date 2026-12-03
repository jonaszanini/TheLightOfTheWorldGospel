<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Scoped abilities for ingest API tokens
    |--------------------------------------------------------------------------
    */
    'abilities' => [
        'ingest:episodes',
        'ingest:assets',
        'ingest:printables',
        'ingest:audio',
        'ingest:podcast',
        'ingest:books',
        'ingest:links',
        'ingest:copy',
        'ingest:stories',
    ],

    /*
    | Alias abilities accepted on tokens (podcast = audio, copy = lead magnet + email).
    */
    'ability_aliases' => [
        'ingest:podcast' => 'ingest:audio',
    ],

    'rate_limit_per_minute' => (int) env('INGEST_RATE_LIMIT_PER_MINUTE', 60),

    'max_upload_bytes' => (int) env('INGEST_MAX_UPLOAD_BYTES', 52_428_800),

    'allowed_mimes' => [
        'application/pdf',
        'audio/mpeg',
        'audio/mp3',
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
    ],

    'service_user_email_domain' => 'ingest.internal.lotw',

];
