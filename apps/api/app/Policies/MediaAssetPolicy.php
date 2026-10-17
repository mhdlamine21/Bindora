<?php

namespace App\Policies;

use App\Models\MediaAsset;
use App\Models\User;

class MediaAssetPolicy extends TenantOwnedPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->membershipFor($user) !== null;
    }

    public function create(User $user): bool
    {
        return $this->membershipFor($user) !== null;
    }

    // seul l uploader ou un organization_admin/editor peut supprimer
    public function delete(User $user, MediaAsset $media): bool
    {
        $membership = $this->membershipFor($user);

        if ($membership === null) {
            return false;
        }

        if (in_array($membership->role, ["organization_admin", "editor"], true)) {
            return true;
        }

        return $media->uploader_id === $user->id;
    }
}
