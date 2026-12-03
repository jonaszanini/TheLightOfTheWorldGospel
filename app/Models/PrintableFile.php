<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class PrintableFile extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'printable_id',
        'media_asset_id',
        'sort',
        'label',
        'source_name',
        'source_path',
        'file_kind',
        'pages',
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
}
