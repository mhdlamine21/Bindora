<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Privacy\StoreCookieConsentRequest;
use App\Models\CookieConsent;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;

class CookieConsentController extends Controller
{
    // version actuelle de la politique cookies, a incrementer si son
    // contenu change substantiellement, provoque une redemande de choix
    private const POLICY_VERSION = "2026-01-05";

    public function __construct(
        private readonly TenancyContext $tenancyContext
    ) {
    }

    // cree ou met a jour le choix, identifie par un jeton anonyme genere
    // cote client, aucune donnee personnelle n est collectee ici
    public function store(StoreCookieConsentRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $consent = CookieConsent::updateOrCreate(
            ["consent_token" => $validated["consent_token"]],
            [
                "organization_id" => $this->tenancyContext->hasOrganization()
                    ? $this->tenancyContext->organization()->id
                    : null,
                "necessary" => true,
                "preferences" => $validated["preferences"] ?? false,
                "analytics" => $validated["analytics"] ?? false,
                // marketing toujours desactive au mvp, jamais lu depuis
                // la requete, exigence explicite du document
                "marketing" => false,
                "policy_version" => self::POLICY_VERSION,
            ]
        );

        return response()->json([
            "message" => "Preferences cookies enregistrees.",
            "data" => [
                "consent_token" => $consent->consent_token,
                "policy_version" => $consent->policy_version,
                "preferences" => $consent->preferences,
                "analytics" => $consent->analytics,
            ],
        ], 201);
    }

    public function show(string $token): JsonResponse
    {
        $consent = CookieConsent::where("consent_token", $token)->first();

        if ($consent === null) {
            return response()->json(["data" => null]);
        }

        // si la politique a change de version depuis ce choix, on signale
        // qu il faut redemander le consentement, exigence explicite du document
        return response()->json([
            "data" => [
                "preferences" => $consent->preferences,
                "analytics" => $consent->analytics,
                "policy_version" => $consent->policy_version,
                "needs_renewal" => $consent->policy_version !== self::POLICY_VERSION,
            ],
        ]);
    }
}
