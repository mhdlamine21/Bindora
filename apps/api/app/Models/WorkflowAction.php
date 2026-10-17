<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkflowAction extends Model
{
    public $timestamps = false;

    protected $fillable = [
        "content_id",
        "user_id",
        "from_status",
        "to_status",
        "comment",
    ];

    protected function casts(): array
    {
        return ["created_at" => "datetime"];
    }

    public function content(): BelongsTo
    {
        return $this->belongsTo(Content::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
