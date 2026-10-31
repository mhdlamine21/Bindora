<?php

namespace App\Support\Tenancy;

use App\Exceptions\Tenancy\TenantMembershipException;
use App\Exceptions\Tenancy\TenantNotResolvedException;
use App\Exceptions\Tenancy\TenantSuspendedException;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

/**
 * Contexte de multi-tenancy pour la requête HTTP en cours.
 *
 * Responsabilité unique : encapsuler l'organisation active identifiée
 * pour la requête et valider l'appartenance de l'utilisateur authentifié.
 *
 * Ce service singleton est alimenté exclusivement par le middleware ResolveTenant,
 * garantissant un point unique de contrôle pour toute la logique métier.
 */
class TenancyContext
{
    /**
     * Instance de l'organisation active pour la requête courante.
     */
    private ?Organization $organization = null;

    /**
     * Définit l'organisation active après résolution par le middleware.
     * Si l'organisation est marquée comme suspendue, une exception est immédiatement levée.
     *
     * @param Organization|null $organization
     * @throws TenantSuspendedException
     */
    public function setOrganization(?Organization $organization): void
    {
        if ($organization !== null && $organization->isSuspended()) {
            throw new TenantSuspendedException();
        }

        $this->organization = $organization;
    }

    /**
     * Retourne l'organisation active courante.
     * Garantit un typage non-nullable : si aucune organisation n'a pu être résolue,
     * l'exception TenantNotResolvedException est levée.
     *
     * @return Organization
     * @throws TenantNotResolvedException
     */
    public function organization(): Organization
    {
        if ($this->organization === null) {
            throw new TenantNotResolvedException();
        }

        return $this->organization;
    }

    /**
     * Indique si une organisation a été résolue pour la requête.
     *
     * @return bool
     */
    public function hasOrganization(): bool
    {
        return $this->organization !== null;
    }

    /**
     * Vérifie de manière stricte que l'utilisateur appartient à l'organisation active
     * avec une invitation validée (accepted_at non nul).
     *
     * @param User $user Utilisateur à contrôler
     * @return Membership Ligne d'adhésion correspondante
     * @throws TenantMembershipException Si l'utilisateur n'est pas membre actif
     */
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
