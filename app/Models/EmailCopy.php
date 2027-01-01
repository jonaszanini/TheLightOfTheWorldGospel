<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class EmailCopy extends Model
{
    use HasTranslations;
    use SoftDeletes;

    protected $fillable = [
        'slug',
        'subject',
        'body',
        'status',
        'approved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'approved_at' => 'datetime',
            'translations' => 'array',
        ];
    }
}
