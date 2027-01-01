<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Approved public display pricing is standardized strictly to CAD$.
    | Legacy 'usd' array key is kept only for internal/test compatibility.
    | Checkout still uses Stripe price IDs from env.
    |--------------------------------------------------------------------------
    */
    'display' => [
        'cad' => [
            'monthly_cents' => 700,
            'yearly_cents' => 5900,
        ],
        'usd' => [
            'monthly_cents' => 600,
            'yearly_cents' => 5000,
        ],
    ],

    'trial_days' => 7,

    'subscriptions_live' => filter_var(env('SUBSCRIPTIONS_LIVE', false), FILTER_VALIDATE_BOOLEAN),

    'waitlist' => [
        'lead_magnet_slug' => env('WAITLIST_LEAD_MAGNET_SLUG', 'free-coloring-pack'),
        'consent_text' => 'I am 18 or older and want the free 5-page coloring pack sent to this email.',
        'marketing_consent_text' => 'Also email me when membership opens and when new stories are added.',
    ],

    /*
    |--------------------------------------------------------------------------
    | Free demo game (Sprint 6+ builds games; rule only for now)
    |--------------------------------------------------------------------------
    */
    'demo' => [
        'story_slug' => env('MEMBERSHIP_DEMO_STORY_SLUG'),
        'game' => 'hidden_objects',
    ],

    'games' => [
        'hidden_objects' => 'Hidden Objects',
        'coloring_studio' => 'Coloring Studio',
        'quiz' => 'Quiz',
    ],

];
