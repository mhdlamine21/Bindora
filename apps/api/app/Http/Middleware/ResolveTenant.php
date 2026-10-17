<?php

namespace App\Http\Middleware;

use App\Exceptions\Tenancy\TenancyException;
use App\Support\Tenancy\SessionTenantResolver;
use App\Support\Tenancy\SubdomainTenantResolver;
use App\Support\Tenancy\TenancyContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    public function __construct(
        private readonly TenancyContext $tenancyContext
    ) {
    }

    // s execute apres sanctum et avant toute policy, choisit l adaptateur
    // selon un parametre de route explicite plutot qu une inference fragile
    // sur le nom de domaine, ce qui reste testable simplement
    public function handle(Request $request, Closure $next, string $mode = "session"): Response
    {
        $resolver = match ($mode) {
            "subdomain" => new SubdomainTenantResolver(config("app.root_domain")),
            "session" => new SessionTenantResolver(),
            default => throw new \InvalidArgumentException("mode de resolution de tenant inconnu : {$mode}"),
        };

        try {
            $organization = $resolver->resolve($request);
            $this->tenancyContext->setOrganization($organization);

            // aucune organisation resolue, la requete est court circuitee ici
            // un controleur en aval n a donc jamais a gerer un cas null
            if (! $this->tenancyContext->hasOrganization()) {
                throw new \App\Exceptions\Tenancy\TenantNotResolvedException();
            }
        } catch (TenancyException $exception) {
            return $this->respondToTenancyFailure($exception, $request);
        }

        return $next($request);
    }

    // vis a vis d un visiteur non authentifie, tenantnotresolved et
    // tenantsuspended renvoient exactement la meme reponse generique
    // pour eviter l enumeration des organisations existantes, decision
    // actee lors de la revue securite
    private function respondToTenancyFailure(TenancyException $exception, Request $request): Response
    {
        $isAuthenticated = $request->user() !== null;

        if ($exception instanceof \App\Exceptions\Tenancy\TenantSuspendedException && $isAuthenticated) {
            return response()->json([
                "message" => "Cette organisation est en cours de suppression.",
            ], 403);
        }

        if ($exception instanceof \App\Exceptions\Tenancy\TenantMembershipException) {
            return response()->json([
                "message" => "Acces non autorise a cette organisation.",
            ], 403);
        }

        return response()->json([
            "message" => "Organisation introuvable.",
        ], 404);
    }
}
