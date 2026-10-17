<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CookieConsent extends Model
{
    protected $fillable = [
        "organization_id",
        "consent_token",
        "necessary",
        "preferences",
        "analytics",
        "marketing",
        "policy_version",
    ];

    protected function casts(): array
    {
        return [
            "necessary" => "boolean",
            "preferences" => "boolean",
            "analytics" => "boolean",
            "marketing" => "boolean",
        ];
    }
}
