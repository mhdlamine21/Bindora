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
        // 1. Resolution explicite par en-tete X-Organization-Slug ou parametre ?org=
        // Permet aux frontends headless externes (ex: CodeZoneSN) et au dev local
        // de cibler une organisation precise sans dependre du DNS
        $explicitSlug = $request->header("X-Organization-Slug") ?? $request->query("org");
        if (is_string($explicitSlug) && trim($explicitSlug) !== "") {
            $cleanSlug = strtolower(trim($explicitSlug));
            if (! in_array($cleanSlug, ["admin", "api", "www"], true)) {
                return Organization::query()
                    ->where("slug", $cleanSlug)
                    ->whereNull("deleted_at")
                    ->first();
            }
        }

        // 2. Prend en priorite l entete Host transmis (y compris en tests/proxies),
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
            // En developpement local uniquement, si l utilisateur accede directement
            // a http://localhost:3001 sans sous-domaine .bindora.test, on retombe
            // sur la premiere organisation active pour eviter une page 404
            $cleanHost = preg_replace('/:\d+$/', '', strtolower(trim((string) $host)));
            if (app()->environment("local") && in_array($cleanHost, ["localhost", "127.0.0.1"], true)) {
                return Organization::query()
                    ->whereNull("deleted_at")
                    ->orderBy("id")
                    ->first();
            }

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
