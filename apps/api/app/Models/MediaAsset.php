<?php

namespace App\Models;

use App\Support\Tenancy\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class MediaAsset extends Model
{
    use BelongsToOrganization;
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        "uploader_id",
        "disk_path",
        "disk",
        "original_filename",
        "mime_type",
        "size_bytes",
        "alt_text",
        "visibility",
    ];

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, "uploader_id");
    }

    public function isPublic(): bool
    {
        return $this->visibility === "public";
    }
}
