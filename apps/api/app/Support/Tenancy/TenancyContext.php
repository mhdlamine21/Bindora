<?php

namespace App\Support\Tenancy;

use App\Exceptions\Tenancy\TenantMembershipException;
use App\Exceptions\Tenancy\TenantNotResolvedException;
use App\Exceptions\Tenancy\TenantSuspendedException;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

// responsabilite unique : savoir quelle est l organisation active pour la
// requete en cours, et verifier qu un utilisateur en fait bien partie
// ne gere jamais les permissions fines (role des policies) ni les
// parametres metier de l organisation (role d un autre module)
class TenancyContext
{
    private ?Organization $organization = null;

    // appele une seule fois par le middleware resolvetenant, jamais par
    // le code metier directement, garantit qu il n y a qu un seul chemin
    // pour definir l organisation active de la requete
    public function setOrganization(?Organization $organization): void
    {
        if ($organization !== null && $organization->isSuspended()) {
            throw new TenantSuspendedException();
        }

        $this->organization = $organization;
    }

    // jamais nullable a l usage : si aucune organisation n a ete resolue
    // le middleware a deja court circuite la requete avant d atteindre
    // ce point, un controleur n a donc jamais a gerer de cas null
    public function organization(): Organization
    {
        if ($this->organization === null) {
            throw new TenantNotResolvedException();
        }

        return $this->organization;
    }

    public function hasOrganization(): bool
    {
        return $this->organization !== null;
    }

    // verifie qu un utilisateur donne appartient bien a l organisation
    // active, leve une exception distincte plutot que de retourner faux
    // pour forcer le code appelant a traiter le cas d echec explicitement
    public function assertMember(User $user): Membership
    {
        $membership = Membership::query()
            ->where("organization_id", $this->organization()->id)
            ->where("user_id", $user->id)
            ->whereNotNull("accepted_at")
            ->first();

        if ($membership === null) {
            throw new TenantMembershipException();
        }

        return $membership;
    }
}
