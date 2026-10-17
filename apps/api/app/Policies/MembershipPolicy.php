<?php

namespace App\Policies;

use App\Models\Membership;
use App\Models\User;

class MembershipPolicy extends TenantOwnedPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->membershipFor($user) !== null;
    }

    // seul un organization_admin peut inviter un membre
    public function invite(User $user): bool
    {
        return $this->membershipFor($user)?->isOrganizationAdmin() ?? false;
    }

    // seul un organization_admin peut changer le role d un membre
    // et jamais retirer le role admin au dernier admin restant
    public function updateRole(User $user, Membership $target): bool
    {
        $membership = $this->membershipFor($user);

        if (! $membership?->isOrganizationAdmin()) {
            return false;
        }

        if ($target->isOrganizationAdmin() && $this->isLastOrganizationAdmin($target)) {
            return false;
        }

        return true;
    }

    // seul un organization_admin peut retirer un membre, jamais le
    // dernier organization_admin restant, decision actee au grill
    public function remove(User $user, Membership $target): bool
    {
        $membership = $this->membershipFor($user);

        if (! $membership?->isOrganizationAdmin()) {
            return false;
        }

        if ($target->isOrganizationAdmin() && $this->isLastOrganizationAdmin($target)) {
            return false;
        }

        return true;
    }

    // un membre peut toujours quitter lui meme, sauf s il est le dernier
    // organization_admin, il doit d abord promouvoir quelqu un d autre
    public function leave(User $user, Membership $target): bool
    {
        if ($target->user_id !== $user->id) {
            return false;
        }

        if ($target->isOrganizationAdmin() && $this->isLastOrganizationAdmin($target)) {
            return false;
        }

        return true;
    }

    private function isLastOrganizationAdmin(Membership $membership): bool
    {
        return Membership::query()
            ->where("organization_id", $membership->organization_id)
            ->where("role", "organization_admin")
            ->whereNotNull("accepted_at")
            ->count() <= 1;
    }
}
