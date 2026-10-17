<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Organization extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        "name",
        "slug",
        "sector",
        "logo_path",
        "primary_color",
        "timezone",
    ];

    protected function casts(): array
    {
        return [
            "suspended_at" => "datetime",
            "deletion_scheduled_for" => "datetime",
        ];
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(Membership::class);
    }

    // vrai si l organisation est en periode de grace avant purge definitive
    // decision actee au grill : 30 jours par defaut, voir env
    public function isSuspended(): bool
    {
        return $this->suspended_at !== null;
    }

    // programme la suppression avec periode de grace plutot qu une
    // suppression immediate, jamais de perte de donnees accidentelle
    public function scheduleForDeletion(): void
    {
        $graceDays = (int) env("ORGANIZATION_DELETION_GRACE_DAYS", 30);

        $this->forceFill([
            "suspended_at" => now(),
            "deletion_scheduled_for" => now()->addDays($graceDays),
        ])->save();
    }
}
