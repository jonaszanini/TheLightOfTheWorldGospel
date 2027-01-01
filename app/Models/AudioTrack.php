<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AudioTrack extends Model
{
    use HasTranslations;
    use SoftDeletes;

    protected $fillable = [
        'slug',
        'title',
        'episode_id',
        'asset_id',
        'background_desktop_asset_id',
        'background_mobile_asset_id',
        'duration_seconds',
        'sort',
        'category',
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
            'translations' => 'array',
        ];
    }

    /**
     * @return BelongsTo<MediaAsset, $this>
     */
    public function asset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'asset_id');
    }

    /**
     * @return BelongsTo<Episode, $this>
     */
    public function episode(): BelongsTo
    {
        return $this->belongsTo(Episode::class);
    }

    /**
     * @return BelongsTo<MediaAsset, $this>
     */
    public function backgroundDesktopAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'background_desktop_asset_id');
    }

    /**
     * @return BelongsTo<MediaAsset, $this>
     */
    public function backgroundMobileAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'background_mobile_asset_id');
    }

    /**
     * @param  Builder<AudioTrack>  $query
     * @return Builder<AudioTrack>
     */
    public function scopeCategory(Builder $query, string $category): Builder
    {
        return $query->where('category', $category);
    }

    /**
     * @param  Builder<AudioTrack>  $query
     * @return Builder<AudioTrack>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }
}
