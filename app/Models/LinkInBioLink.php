<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class LinkInBioLink extends Model
{
    use HasTranslations;
    use SoftDeletes;

    protected $fillable = [
        'label',
        'url',
        'sort',
        'is_active',
        'external_id',
        'icon',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'translations' => 'array',
        ];
    }
}
