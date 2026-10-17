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
        // Prend en priorite l entete Host transmis (y compris en tests/proxies),
        // puis HTTP_HOST et enfin getHost()
        $host = $request->header("X-Forwarded-Host")
            ?? $request->header("X-Original-Host")
            ?? $request->header("Host")
            ?? $request->server->get("HTTP_HOST")
            ?? $request->getHost();

        $slug = $this->extractSlug((string) $host);

        if ($slug === null && ($origin = $request->header("Origin") ?? $request->header("Referer"))) {
            $parsedHost = parse_url($origin, PHP_URL_HOST);
            if ($parsedHost) {
                $slug = $this->extractSlug($parsedHost);
            }
        }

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
    // gere les ports (:8000, :3000) et la casse
    private function extractSlug(string $host): ?string
    {
        // Supprime le port eventuel
        $host = preg_replace('/:\d+$/', '', strtolower(trim($host)));

        $suffix = "." . strtolower(trim($this->rootDomain));

        if (! str_ends_with($host, $suffix)) {
            return null;
        }

        $slug = substr($host, 0, -strlen($suffix));

        // les sous-domaines reserves ne sont jamais traites comme des slugs
        if ($slug === "" || $slug === "admin" || $slug === "api" || $slug === "www") {
            return null;
        }

        return $slug;
    }
}
