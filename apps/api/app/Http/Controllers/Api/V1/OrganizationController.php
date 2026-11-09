<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organizations\CreateOrganizationRequest;
use App\Http\Resources\OrganizationResource;
use App\Models\Membership;
use App\Models\Organization;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrganizationController extends Controller
{
    public function __construct(
        private readonly TenancyContext $tenancyContext
    ) {
    }

    // creation d une organisation a l onboarding, l utilisateur qui cree
    // devient automatiquement organization_admin, transaction atomique pour
    // ne jamais laisser une organisation sans aucun membre admin
    public function store(CreateOrganizationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $organization = DB::transaction(function () use ($validated, $request) {
            $organization = Organization::create([
                "name" => $validated["name"],
                "slug" => $validated["slug"],
                "sector" => $validated["sector"] ?? null,
                "timezone" => $validated["timezone"] ?? "UTC",
            ]);

            Membership::create([
                "organization_id" => $organization->id,
                "user_id" => $request->user()->id,
                "role" => "organization_admin",
                "accepted_at" => now(),
            ]);

            return $organization;
        });

        // definit immediatement cette organisation comme active en session
        // pour que l utilisateur soit place dedans sans reconnexion
        $request->session()->put("active_organization_id", $organization->id);

        return response()->json([
            "message" => "Organisation creee avec succes.",
            "data" => new OrganizationResource($organization),
        ], 201);
    }

    // bug reel trouve : le mecanisme de suppression avec periode de grace
    // (organization::schedulefordeletion, organizationpolicy::delete)
    // existait depuis la phase 3 mais n etait expose par aucune route
    public function destroy(Request $request): JsonResponse
    {
        $organization = $this->tenancyContext->organization();

        $this->authorize("delete", $organization);

        $organization->scheduleForDeletion();

        return response()->json([
            "message" => "Organisation programmee pour suppression. "
                . "Une periode de grace de "
                . env("ORGANIZATION_DELETION_GRACE_DAYS", 30)
                . " jours s applique avant la purge definitive.",
        ]);
    }

    // permet de changer l organisation active en session, utile pour un
    // utilisateur membre de plusieurs organisations
    public function switch(Request $request): JsonResponse
    {
        $request->validate(["organization_id" => ["required", "integer"]]);

        $hasMembership = Membership::query()
            ->where("organization_id", $request->integer("organization_id"))
            ->where("user_id", $request->user()->id)
            ->whereNotNull("accepted_at")
            ->exists();

        if (! $hasMembership) {
            return response()->json([
                "message" => "Vous n appartenez pas a cette organisation.",
            ], 403);
        }

        $request->session()->put("active_organization_id", $request->integer("organization_id"));

        return response()->json(["message" => "Organisation active changee."]);
    }

    // mise a jour des parametres de l organisation active (reserve a organization_admin)
    public function update(Request $request): JsonResponse
    {
        $organization = $this->tenancyContext->organization();

        $this->authorize("update", $organization);

        $validated = $request->validate([
            "name" => ["sometimes", "required", "string", "max:255"],
            "slug" => [
                "sometimes",
                "required",
                "string",
                "max:100",
                "alpha_dash",
                \Illuminate\Validation\Rule::notIn(["admin", "api", "www", "mail", "cdn", "static"]),
                \Illuminate\Validation\Rule::unique("organizations", "slug")->ignore($organization->id),
            ],
            "sector" => ["nullable", "string", "max:100"],
            "timezone" => ["sometimes", "required", "string", "max:64"],
            "primary_color" => ["nullable", "string", "max:20"],
            "logo_path" => ["nullable", "string", "max:2048"],
        ]);

        $organization->update($validated);

        return response()->json([
            "message" => "Organisation mise a jour.",
            "data" => new OrganizationResource($organization->fresh()),
        ]);
    }
}
