<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Stripe subscription price IDs (test mode)
    |--------------------------------------------------------------------------
    |
    | Never hard-code amounts. Jonas approves prices before live products exist.
    |
    */
    'prices' => [
        'monthly' => [
            'cad' => env('STRIPE_PRICE_MONTHLY_CAD'),
            'usd' => env('STRIPE_PRICE_MONTHLY_USD'),
        ],
        'yearly' => [
            'cad' => env('STRIPE_PRICE_YEARLY_CAD'),
            'usd' => env('STRIPE_PRICE_YEARLY_USD'),
        ],
    ],

    'default_currency_for_country' => [
        'CA' => 'cad',
        'US' => 'usd',
    ],

];
