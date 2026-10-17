<?php

namespace App\Models;

use App\Support\Tenancy\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Content extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        "author_id",
        "category_id",
        "type",
        "title",
        "slug",
        "excerpt",
        "content",
        "cover_image_path",
        "language",
        "seo_title",
        "seo_description",
        "scheduled_at",
    ];

    protected function casts(): array
    {
        return [
            "content" => "array",
            "published_at" => "datetime",
            "scheduled_at" => "datetime",
        ];
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, "author_id");
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    public function workflowActions(): HasMany
    {
        return $this->hasMany(WorkflowAction::class)->orderByDesc("created_at");
    }

    // visible cote site public uniquement si publie, jamais a cause d un
    // cache errone, regle rappelee dans docs/architecture/caching.md
    public function isPubliclyVisible(): bool
    {
        return $this->status === "published"
            && $this->published_at !== null
            && $this->published_at->isPast();
    }
}
