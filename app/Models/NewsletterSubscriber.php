<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class NewsletterSubscriber extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'email',
        'adult_confirmed_at',
        'consent_text',
        'consented_at',
        'marketing_consent_at',
        'marketing_consent_text',
        'confirmation_token',
        'confirmed_at',
        'unsubscribed_at',
        'source',
        'ip_hash',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'adult_confirmed_at' => 'datetime',
            'consented_at' => 'datetime',
            'marketing_consent_at' => 'datetime',
            'confirmed_at' => 'datetime',
            'unsubscribed_at' => 'datetime',
        ];
    }
}
