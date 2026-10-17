<?php

namespace App\Support\Tenancy;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// a utiliser sur chaque modele metier tenant-aware (content, mediaasset, etc)
// applique le global scope d isolation et renseigne automatiquement
// organization_id a la creation depuis le contexte actif
trait BelongsToOrganization
{
    public static function bootBelongsToOrganization(): void
    {
        static::addGlobalScope(new BelongsToOrganizationScope());

        static::creating(function ($model) {
            if (empty($model->organization_id)) {
                $tenancyContext = app(TenancyContext::class);

                if ($tenancyContext->hasOrganization()) {
                    $model->organization_id = $tenancyContext->organization()->id;
                }
            }
        });
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }
}
