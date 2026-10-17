<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class LoginController extends Controller
{
    public function __invoke(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        // sanctum gere la session via cookie httponly, aucun token
        // n est jamais renvoye dans le corps de la reponse
        if (! Auth::attempt($credentials, remember: true)) {
            // message volontairement generique, pas d indication sur
            // quel champ est errone pour eviter l enumeration de comptes
            throw ValidationException::withMessages([
                "email" => ["Identifiants incorrects."],
            ]);
        }

        $request->session()->regenerate();

        $user = $request->user();

        if (! $user->is_active) {
            Auth::logout();

            throw ValidationException::withMessages([
                "email" => ["Ce compte n est plus actif."],
            ]);
        }

        return response()->json([
            "message" => "Connexion reussie.",
            "data" => new UserResource($user),
        ]);
    }
}
