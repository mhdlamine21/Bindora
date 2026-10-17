<?php

namespace App\Policies;

use App\Models\Membership;
use App\Models\User;
use App\Support\Tenancy\TenancyContext;

// ordre de verification impose a toute policy fille : 1 appartenance tenant
// (ici, heritee) puis 2 role puis 3 propriete de la ressource
// centralise la verification tenant pour eviter sa duplication dans
// chaque policy specifique
abstract class TenantOwnedPolicy
{
    // retourne l appartenance de l utilisateur a l organisation active,
    // ou null s il n en fait pas partie, a appeler en premier dans
    // chaque methode de policy fille avant toute verification de role
    protected function membershipFor(User $user): ?Membership
    {
        $tenancyContext = app(TenancyContext::class);

        if (! $tenancyContext->hasOrganization()) {
            return null;
        }

        return Membership::query()
            ->where("organization_id", $tenancyContext->organization()->id)
            ->where("user_id", $user->id)
            ->whereNotNull("accepted_at")
            ->first();
    }
}
