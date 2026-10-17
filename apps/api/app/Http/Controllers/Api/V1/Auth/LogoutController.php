<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LogoutController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        Auth::guard("web")->logout();

        // purge le cache d instance des guards deja resolus dans la requete
        // sans cela, un guard sanctum resolu plus tot peut encore repondre
        // authentifie meme apres la deconnexion du guard web
        Auth::forgetGuards();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            "message" => "Deconnexion reussie.",
        ]);
    }
}
