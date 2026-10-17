<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password as PasswordRule;

class PasswordResetController extends Controller
{
    // demande de lien de reinitialisation, reponse volontairement identique
    // que l e-mail existe ou non, pour eviter l enumeration de comptes
    public function sendResetLink(Request $request): JsonResponse
    {
        $request->validate(["email" => ["required", "email"]]);

        Password::sendResetLink($request->only("email"));

        return response()->json([
            "message" => "Si un compte existe avec cette adresse, un e-mail a ete envoye.",
        ]);
    }

    // le token a une duree de vie limitee, geree nativement par laravel
    // via config/auth.php passwords.expire (60 minutes par defaut)
    public function reset(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            "token" => ["required"],
            "email" => ["required", "email"],
            "password" => ["required", "confirmed", PasswordRule::min(10)->mixedCase()->numbers()],
        ]);

        if ($validator->fails()) {
            return response()->json(["errors" => $validator->errors()], 422);
        }

        $status = Password::reset(
            $request->only("email", "password", "password_confirmation", "token"),
            function ($user) use ($request) {
                $user->forceFill([
                    "password" => $request->password,
                ])->setRememberToken(str()->random(60));

                $user->save();
            }
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                "message" => "Ce lien de reinitialisation est invalide ou a expire.",
            ], 422);
        }

        return response()->json(["message" => "Mot de passe reinitialise avec succes."]);
    }
}
