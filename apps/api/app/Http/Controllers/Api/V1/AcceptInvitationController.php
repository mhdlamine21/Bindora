<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organizations\AcceptInvitationRequest;
use App\Models\Membership;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AcceptInvitationController extends Controller
{
    // point manquant depuis la phase 3 : sans cet endpoint, un membre
    // invite ne pouvait jamais reellement rejoindre une organisation,
    // accepted_at restait indefiniment nul
    public function __invoke(AcceptInvitationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $membership = Membership::query()
            ->withoutGlobalScopes()
            ->where("invitation_token", $validated["token"])
            ->whereNull("accepted_at")
            ->first();

        if ($membership === null) {
            return response()->json([
                "message" => "Ce lien d invitation est invalide ou a deja ete utilise.",
            ], 422);
        }

        if ($membership->invitation_expires_at !== null && $membership->invitation_expires_at->isPast()) {
            return response()->json([
                "message" => "Ce lien d invitation a expire. Demandez une nouvelle invitation.",
            ], 422);
        }

        // membershipcontroller::invite utilise firstorcreate : si l adresse
        // invitee correspond a un compte deja verifie (donc deja existant,
        // avec son propre mot de passe), on ne touche jamais a ce mot de
        // passe ici, sous peine de casser l acces de cette personne a
        // toutes ses autres organisations. seul un compte fraichement
        // cree par l invitation (jamais verifie) recoit son premier
        // mot de passe via ce formulaire. faille reelle trouvee et
        // corrigee en reecrivant les tests e2e.
        $isNewAccount = ! $membership->user->hasVerifiedEmail();

        DB::transaction(function () use ($membership, $validated, $isNewAccount) {
            if ($isNewAccount) {
                $membership->user->forceFill([
                    "password" => $validated["password"],
                    "email_verified_at" => now(),
                ])->save();
            }

            // le jeton est efface apres usage, un lien d invitation ne
            // peut jamais etre reutilise
            $membership->forceFill([
                "accepted_at" => now(),
                "invitation_token" => null,
            ])->save();
        });

        return response()->json([
            "message" => "Invitation acceptee. Vous pouvez maintenant vous connecter.",
        ]);
    }
}
