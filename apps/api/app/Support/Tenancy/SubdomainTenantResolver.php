<?php

namespace App\Support\Tenancy;

use App\Models\Organization;
use Illuminate\Http\Request;

class SubdomainTenantResolver implements TenantResolver
{
    public function __construct(
        private readonly string $rootDomain
    ) {
    }

    public function resolve(Request $request): ?Organization
    {
        $slug = $this->extractSlug($request->getHost());

        if ($slug === null) {
            return null;
        }

        return Organization::query()
            ->where("slug", $slug)
            ->whereNull("deleted_at")
            ->first();
    }

    // extrait le sous domaine a partir du hote complet de la requete
    // institut-demo.bindora.test -> institut-demo
    // retourne null si le hote n est pas un sous domaine du domaine racine
    private function extractSlug(string $host): ?string
    {
        $suffix = "." . $this->rootDomain;

        if (! str_ends_with($host, $suffix)) {
            return null;
        }

        $slug = substr($host, 0, -strlen($suffix));

        // le domaine admin n est jamais traite comme un slug d organisation
        if ($slug === "" || $slug === "admin" || $slug === "api") {
            return null;
        }

        return $slug;
    }
}
