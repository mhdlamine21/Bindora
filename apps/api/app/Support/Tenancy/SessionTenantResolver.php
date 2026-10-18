<?php

namespace App\Support\Tenancy;

use App\Models\Organization;
use Illuminate\Http\Request;

class SessionTenantResolver implements TenantResolver
{
    public function resolve(Request $request): ?Organization
    {
        $user = $request->user();

        if ($user === null) {
            return null;
        }

        $organizationId = $request->hasSession()
            ? $request->session()->get("active_organization_id")
            : null;

        // aucune organisation active choisie, on retombe sur la premiere
        // appartenance acceptee de l utilisateur, comportement previsible
        // pour un utilisateur qui vient de se connecter
        if ($organizationId === null) {
            $membership = $user->memberships()->whereNotNull("accepted_at")->first();

            return $membership?->organization;
        }

        return Organization::query()
            ->where("id", $organizationId)
            ->whereNull("deleted_at")
            ->first();
    }
}
