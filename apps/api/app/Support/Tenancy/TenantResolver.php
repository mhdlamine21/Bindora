<?php

namespace App\Support\Tenancy;

use App\Models\Organization;
use Illuminate\Http\Request;

// seam decide en revue d architecture : une seule methode, deux adaptateurs
// concrets (subdomaintenantresolver, sessiontenantresolver), le code
// appelant ne connait jamais lequel est utilise, seul le routing choisit
interface TenantResolver
{
    // retourne l organisation active pour cette requete, ou null si aucune
    // organisation ne peut etre determinee, jamais d exception ici
    // c est tenancycontext qui transforme le null en exception adaptee
    public function resolve(Request $request): ?Organization;
}
