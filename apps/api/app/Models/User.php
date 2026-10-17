<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use HasApiTokens;
    use HasFactory;
    use Notifiable;

    protected $fillable = [
        "name",
        "email",
        "password",
    ];

    protected $hidden = [
        "password",
        "remember_token",
    ];

    protected function casts(): array
    {
        return [
            "email_verified_at" => "datetime",
            "anonymized_at" => "datetime",
            "is_active" => "boolean",
            "password" => "hashed",
        ];
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(Membership::class);
    }

    // vrai si le compte a ete anonymise suite a une demande de suppression
    // le contenu redige par cet utilisateur reste attribue a cet id
    // pour preserver l historique editorial et l audit log
    public function isAnonymized(): bool
    {
        return $this->anonymized_at !== null;
    }

    // remplace les donnees personnelles par des valeurs neutres
    // ne supprime jamais physiquement la ligne, decision actee au grill
    public function anonymize(): void
    {
        $this->forceFill([
            "name" => "Utilisateur supprime",
            "email" => "anonymized-" . $this->id . "@bindora.invalid",
            "password" => bcrypt(bin2hex(random_bytes(32))),
            "anonymized_at" => now(),
            "is_active" => false,
            "remember_token" => null,
        ])->save();

        $this->tokens()->delete();
    }
}
