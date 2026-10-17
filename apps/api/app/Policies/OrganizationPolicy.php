<?php

namespace App\Policies;

use App\Models\User;

class OrganizationPolicy extends TenantOwnedPolicy
{
    public function view(User $user): bool
    {
        return $this->membershipFor($user) !== null;
    }

    public function update(User $user): bool
    {
        return $this->membershipFor($user)?->isOrganizationAdmin() ?? false;
    }

    // seul un organization_admin peut initier la suppression, avec periode
    // de grace geree par organization::schedulefordeletion
    public function delete(User $user): bool
    {
        return $this->membershipFor($user)?->isOrganizationAdmin() ?? false;
    }
}
