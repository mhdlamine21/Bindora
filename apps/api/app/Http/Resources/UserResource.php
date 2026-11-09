<?php

namespace App\Http\Resources;

use App\Models\MediaAsset;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // liste blanche explicite des champs exposes
        // jamais de mot de passe, de remember_token ni de token d acces ici
        $payload = [
            "id" => $this->id,
            "name" => $this->name,
            "email" => $this->email,
            "email_verified_at" => $this->email_verified_at,
            "created_at" => $this->created_at,
        ];

        // sur l endpoint /api/v1/me, enrichit la reponse avec l organisation
        // active, le role courant, la liste des organisations et le quota media
        if ($request->is("api/v1/me")) {
            $memberships = $this->memberships()
                ->whereNotNull("accepted_at")
                ->with("organization")
                ->get()
                ->filter(fn ($m) => $m->organization !== null && $m->organization->deleted_at === null)
                ->values();

            $sessionOrgId = $request->hasSession()
                ? $request->session()->get("active_organization_id")
                : null;

            $activeMembership = ($sessionOrgId ? $memberships->firstWhere("organization_id", (int) $sessionOrgId) : null)
                ?? $memberships->first();

            $formatMembershipOrg = fn ($m) => [
                "id" => $m->organization->id,
                "name" => $m->organization->name,
                "slug" => $m->organization->slug,
                "sector" => $m->organization->sector,
                "timezone" => $m->organization->timezone,
                "logo_path" => $m->organization->logo_path,
                "primary_color" => $m->organization->primary_color,
                "role" => $m->role,
            ];

            $payload["active_organization"] = $activeMembership
                ? $formatMembershipOrg($activeMembership)
                : null;

            $payload["organizations"] = $memberships
                ->map($formatMembershipOrg)
                ->all();

            $payload["storage_used_bytes"] = $activeMembership
                ? (int) MediaAsset::withoutGlobalScopes()
                    ->where("organization_id", $activeMembership->organization->id)
                    ->whereNull("deleted_at")
                    ->sum("size_bytes")
                : 0;
        }

        return $payload;
    }
}
