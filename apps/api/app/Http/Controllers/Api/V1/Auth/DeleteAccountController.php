<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\DeleteAccountRequest;
use App\Models\Membership;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;

class DeleteAccountController extends Controller
{
    // bug reel trouve : user::anonymize() existait depuis la phase 2,
    // teste unitairement, mais jamais expose par aucune route. exigence
    // explicite du document initial ("possibilite de supprimer son
    // compte") jamais vraiment livree. corrige ici.
    public function __invoke(DeleteAccountRequest $request): JsonResponse
    {
        $user = $request->user();

        // verifie, a travers toutes les organisations (pas seulement
        // celle active en session), qu aucune ne se retrouverait sans
        // administrateur si ce compte etait anonymise, meme regle que
        // membershippolicy mais etendue a l ensemble des appartenances
        $adminMemberships = Membership::withoutGlobalScopes()
            ->where("user_id", $user->id)
            ->where("role", "organization_admin")
            ->whereNotNull("accepted_at")
            ->get();

        foreach ($adminMemberships as $membership) {
            $otherAdminsCount = Membership::withoutGlobalScopes()
                ->where("organization_id", $membership->organization_id)
                ->where("role", "organization_admin")
                ->whereNotNull("accepted_at")
                ->where("id", "!=", $membership->id)
                ->count();

            if ($otherAdminsCount === 0) {
                return response()->json([
                    "message" => "Vous etes le dernier administrateur d au moins une organisation. "
                        . "Promouvez un autre membre avant de supprimer votre compte.",
                ], 422);
            }
        }

        $user->anonymize();

        Auth::guard("web")->logout();
        Auth::forgetGuards();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(["message" => "Votre compte a ete supprime."]);
    }
}
