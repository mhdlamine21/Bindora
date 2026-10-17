<?php

namespace App\Models;

use App\Support\Tenancy\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Membership extends Model
{
    use BelongsToOrganization;
    use HasFactory;

    protected $fillable = [
        "organization_id",
        "user_id",
        "role",
        "invitation_token",
        "invited_at",
        "invitation_expires_at",
        "accepted_at",
    ];

    protected function casts(): array
    {
        return [
            "invited_at" => "datetime",
            "invitation_expires_at" => "datetime",
            "accepted_at" => "datetime",
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isPending(): bool
    {
        return $this->accepted_at === null;
    }

    public function isOrganizationAdmin(): bool
    {
        return $this->role === "organization_admin";
    }
}
