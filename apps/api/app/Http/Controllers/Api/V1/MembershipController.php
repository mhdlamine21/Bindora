<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organizations\InviteMemberRequest;
use App\Http\Resources\MembershipResource;
use App\Models\Membership;
use App\Models\User;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MembershipController extends Controller
{
    public function __construct(
        private readonly TenancyContext $tenancyContext
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $this->authorize("viewAny", Membership::class);

        $memberships = Membership::with("user")
            ->where("organization_id", $this->tenancyContext->organization()->id)
            ->get();

        return response()->json(["data" => MembershipResource::collection($memberships)]);
    }

    // invite un membre par e-mail, cree un compte inactif si l e-mail
    // n existe pas encore, l invitation expire apres 7 jours
    public function invite(InviteMemberRequest $request): JsonResponse
    {
        $this->authorize("invite", Membership::class);

        $validated = $request->validated();
        $organization = $this->tenancyContext->organization();

        $user = User::firstOrCreate(
            ["email" => $validated["email"]],
            [
                "name" => Str::before($validated["email"], "@"),
                "password" => bcrypt(Str::random(32)),
            ]
        );

        $existing = Membership::where("organization_id", $organization->id)
            ->where("user_id", $user->id)
            ->first();

        if ($existing !== null) {
            return response()->json([
                "message" => "Cette personne est deja membre ou invitee dans cette organisation.",
            ], 422);
        }

        $membership = Membership::create([
            "organization_id" => $organization->id,
            "user_id" => $user->id,
            "role" => $validated["role"],
            "invitation_token" => Str::random(40),
            "invited_at" => now(),
            "invitation_expires_at" => now()->addDays(7),
        ]);

        // envoi reel de l invitation, ferme le todo laisse en phase 3
        $user->notify(new \App\Notifications\MembershipInvitationNotification($membership));

        return response()->json([
            "message" => "Invitation envoyee.",
            "data" => new MembershipResource($membership),
        ], 201);
    }

    // change le role d un membre, jamais du dernier organization_admin,
    // regle verifiee dans membershippolicy::updaterole
    public function updateRole(Request $request, Membership $membership): JsonResponse
    {
        $this->authorize("updateRole", $membership);

        $request->validate([
            "role" => ["required", "in:organization_admin,editor,reviewer,author,translator,analyst"],
        ]);

        $membership->update(["role" => $request->string("role")]);

        return response()->json([
            "message" => "Role mis a jour.",
            "data" => new MembershipResource($membership),
        ]);
    }

    // retire un membre, jamais le dernier organization_admin,
    // regle verifiee dans membershippolicy::remove
    public function remove(Membership $membership): JsonResponse
    {
        $this->authorize("remove", $membership);

        $membership->delete();

        return response()->json(["message" => "Membre retire de l organisation."]);
    }
}
