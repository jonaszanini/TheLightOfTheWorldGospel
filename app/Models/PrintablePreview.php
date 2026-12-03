<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class PrintablePreview extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'printable_id',
        'media_asset_id',
        'sort',
    ];

    /**
     * @return BelongsTo<Printable, $this>
     */
    public function printable(): BelongsTo
    {
        return $this->belongsTo(Printable::class);
    }

    /**
     * @return BelongsTo<MediaAsset, $this>
     */
    public function mediaAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class);
    }

    public function publicUrl(): ?string
    {
        $asset = $this->mediaAsset;
        if ($asset === null || $asset->visibility !== 'public' || $asset->disk !== 'public') {
            return null;
        }

        $normalized = str_replace(DIRECTORY_SEPARATOR, '/', ltrim($asset->path, '/'));

        return Storage::disk('public')->url($normalized);
    }
}
