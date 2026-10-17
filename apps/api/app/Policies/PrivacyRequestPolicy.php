<?php

namespace App\Policies;

use App\Models\User;

class PrivacyRequestPolicy extends TenantOwnedPolicy
{
    // acces limite aux administrateurs autorises, exigence explicite
    // du document, ni un editor ni un reviewer n y ont acces
    public function viewAny(User $user): bool
    {
        return $this->membershipFor($user)?->isOrganizationAdmin() ?? false;
    }

    public function update(User $user): bool
    {
        return $this->membershipFor($user)?->isOrganizationAdmin() ?? false;
    }
}
