<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Privacy\StorePrivacyRequestRequest;
use App\Http\Resources\PrivacyRequestResource;
use App\Models\PrivacyRequest;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrivacyRequestController extends Controller
{
    public function __construct(
        private readonly TenancyContext $tenancyContext
    ) {
    }

    // soumission publique depuis le site vitrine, aucune authentification
    // requise, resolue par sous domaine comme le reste du site public
    public function store(StorePrivacyRequestRequest $request): JsonResponse
    {
        // meme honeypot anti-spam que l inscription, reponse factice
        if ($request->filled("website")) {
            return response()->json([
                "message" => "Votre demande a bien ete recue et sera traitee selon le cadre applicable.",
            ], 201);
        }

        $validated = $request->validated();

        PrivacyRequest::create([
            "organization_id" => $this->tenancyContext->organization()->id,
            "user_id" => $request->user()?->id,
            "requester_email" => $validated["requester_email"],
            "type" => $validated["type"],
            "message" => $validated["message"] ?? null,
            "status" => "received",
        ]);

        return response()->json([
            // message volontairement neutre, le traitement reel suit
            // le cadre legal applicable, exigence explicite du document
            "message" => "Votre demande a bien ete recue et sera traitee selon le cadre applicable.",
        ], 201);
    }

    // liste reservee aux organization_admin, acces verifie par la policy
    public function index(Request $request): JsonResponse
    {
        $this->authorize("viewAny", PrivacyRequest::class);

        $requests = PrivacyRequest::with("handledByUser")
            ->where("organization_id", $this->tenancyContext->organization()->id)
            ->orderByDesc("created_at")
            ->get();

        return response()->json(["data" => PrivacyRequestResource::collection($requests)]);
    }

    public function updateStatus(Request $request, PrivacyRequest $privacyRequest): JsonResponse
    {
        $this->authorize("update", PrivacyRequest::class);

        $request->validate([
            "status" => ["required", "in:received,identity_check,in_progress,completed,rejected"],
        ]);

        $privacyRequest->update([
            "status" => $request->string("status"),
            "handled_by" => $request->user()->id,
            "handled_at" => now(),
        ]);

        return response()->json([
            "message" => "Statut mis a jour.",
            "data" => new PrivacyRequestResource($privacyRequest),
        ]);
    }
}
