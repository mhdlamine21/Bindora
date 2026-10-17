<?php

namespace App\Policies;

use App\Models\Content;
use App\Models\User;

class ContentPolicy extends TenantOwnedPolicy
{
    public function viewAny(User $user): bool
    {
        return $this->membershipFor($user) !== null;
    }

    // bug reel trouve : cette methode manquait. sans elle, laravel refuse
    // par defaut toute ability non definie sur la policy, et
    // authorize("view", $content) echouait silencieusement en 403 pour
    // absolument tous les utilisateurs, y compris un organization_admin.
    // cassait get /contents/{id} et l historique de workflow partout
    public function view(User $user, Content $content): bool
    {
        return $this->membershipFor($user) !== null;
    }

    // tout membre peut creer un brouillon, meme un author
    public function create(User $user): bool
    {
        return $this->membershipFor($user) !== null;
    }

    // un author ne peut modifier que ses propres brouillons non soumis
    // un editor ou organization_admin peut modifier n importe quel contenu
    public function update(User $user, Content $content): bool
    {
        $membership = $this->membershipFor($user);

        if ($membership === null) {
            return false;
        }

        if (in_array($membership->role, ["editor", "organization_admin"], true)) {
            return true;
        }

        if ($membership->role === "author") {
            return $content->author_id === $user->id
                && in_array($content->status, ["draft", "changes_requested"], true);
        }

        return false;
    }

    public function delete(User $user, Content $content): bool
    {
        $membership = $this->membershipFor($user);

        return $membership?->role === "organization_admin";
    }

    // la transition d etat elle meme est verifiee par contentworkflow,
    // cette methode ne verifie que l appartenance a l organisation,
    // la logique de role par transition ne doit pas etre dupliquee ici
    public function transition(User $user, Content $content): bool
    {
        return $this->membershipFor($user) !== null;
    }
}
