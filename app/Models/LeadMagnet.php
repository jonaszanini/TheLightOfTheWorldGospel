<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class LeadMagnet extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'slug',
        'title',
        'summary',
        'body',
        'primary_asset_id',
        'status',
        'published_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<MediaAsset, $this>
     */
    public function primaryAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'primary_asset_id');
    }
}
