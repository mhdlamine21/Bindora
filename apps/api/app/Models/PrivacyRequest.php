<?php

namespace App\Models;

use App\Support\Tenancy\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrivacyRequest extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        "user_id",
        "requester_email",
        "type",
        "message",
        "status",
        "handled_by",
        "handled_at",
    ];

    protected function casts(): array
    {
        return ["handled_at" => "datetime"];
    }

    public function handledByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, "handled_by");
    }
}
