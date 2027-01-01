<?php

namespace App\Models;

use App\Models\Concerns\HasTranslations;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Episode extends Model
{
    use HasFactory;
    use HasTranslations;
    use SoftDeletes;

    protected $fillable = [
        'number',
        'slug',
        'title',
        'series_id',
        'story_id',
        'bible_reference',
        'verse_text',
        'summary',
        'story_text',
        'parent_questions',
        'prayer',
        'youtube_id',
        'bunny_video_id',
        'duration_seconds',
        'thumbnail_path',
        'video_type',
        'age_range',
        'seo_title',
        'seo_description',
        'source',
        'status',
        'published_at',
        'published_for_members_at',
        'published_public_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'parent_questions' => 'array',
            'published_at' => 'datetime',
            'published_for_members_at' => 'datetime',
            'published_public_at' => 'datetime',
            'translations' => 'array',
        ];
    }

    /**
     * @param  Builder<Episode>  $query
     * @return Builder<Episode>
     */
    public function scopePublished(Builder $query): Builder
    {
        return $query->publishedPublic();
    }

    /**
     * @param  Builder<Episode>  $query
     * @return Builder<Episode>
     */
    public function scopePublishedPublic(Builder $query): Builder
    {
        return $query
            ->where('status', 'published')
            ->whereNotNull('published_public_at')
            ->where('published_public_at', '<=', now());
    }

    /**
     * @param  Builder<Episode>  $query
     * @return Builder<Episode>
     */
    public function scopePublishedForMembers(Builder $query): Builder
    {
        return $query
            ->where('status', 'published')
            ->whereNotNull('published_for_members_at')
            ->where('published_for_members_at', '<=', now());
    }

    /**
     * @return BelongsTo<Series, $this>
     */
    public function series(): BelongsTo
    {
        return $this->belongsTo(Series::class);
    }

    /**
     * @return BelongsTo<Story, $this>
     */
    public function story(): BelongsTo
    {
        return $this->belongsTo(Story::class);
    }

    public function thumbnailUrl(): ?string
    {
        if ($this->thumbnail_path === null || $this->thumbnail_path === '') {
            return null;
        }

        return Storage::disk('public')->url($this->thumbnail_path);
    }

    public function isShort(): bool
    {
        return $this->video_type === 'short';
    }

    /**
     * @param  Builder<Episode>  $query
     * @return Builder<Episode>
     */
    public function scopeLongForm(Builder $query): Builder
    {
        return $query->where('video_type', 'episode');
    }
}
