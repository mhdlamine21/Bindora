<?php

namespace App\Support\Tenancy;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;

// applique automatiquement le filtre organization_id sur tout modele
// qui utilise le trait belongstoorganization, c est le seul endroit du
// projet qui doit connaitre cette regle, un developpeur qui ajoute un
// nouveau modele n a qu a utiliser le trait pour etre protege
class BelongsToOrganizationScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        $tenancyContext = app(TenancyContext::class);

        // si aucune organisation n est active pour cette requete (par exemple
        // une commande artisan lancee hors contexte http), on ne filtre pas
        // silencieusement, on ne filtre pas du tout, le controleur appelant
        // est responsable d avoir garanti la presence d une organisation active
        if (! $tenancyContext->hasOrganization()) {
            return;
        }

        $builder->where(
            $model->getTable() . ".organization_id",
            $tenancyContext->organization()->id
        );
    }
}
