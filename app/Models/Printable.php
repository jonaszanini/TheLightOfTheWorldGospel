<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Printable extends Model
{
    use HasTranslations;
    use SoftDeletes;

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    protected $fillable = [
        'slug',
        'title',
        'summary',
        'description',
        'age_range',
        'verse_text',
        'verse_reference',
        'verse_version',
        'verse_notice',
        'printable_type',
        'access_note',
        'youtube_url',
        'passage',
        'episode_id',
        'preview_asset_id',
        'access',
        'price_cad_cents',
        'price_usd_cents',
        'etsy_url',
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
     * @return HasMany<PrintableFile, $this>
     */
    public function files(): HasMany
    {
        return $this->hasMany(PrintableFile::class)->orderBy('sort');
    }

    /**
     * @return BelongsTo<Episode, $this>
     */
    public function episode(): BelongsTo
    {
        return $this->belongsTo(Episode::class);
    }

    /**
     * @return HasMany<PrintablePreview, $this>
     */
    public function previews(): HasMany
    {
        return $this->hasMany(PrintablePreview::class)->orderBy('sort');
    }

    /**
     * @param  Builder<Printable>  $query
     * @return Builder<Printable>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }
}
