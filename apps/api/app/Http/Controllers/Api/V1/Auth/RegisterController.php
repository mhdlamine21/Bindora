<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;

class RegisterController extends Controller
{
    public function __invoke(RegisterRequest $request): JsonResponse
    {
        // honeypot anti-spam : champ cache cote frontend, jamais rempli
        // par un humain, rempli automatiquement par la plupart des robots
        // reponse de succes factice, ne revele jamais la detection
        if ($request->filled("website")) {
            return response()->json([
                "message" => "Compte cree. Verifiez votre boite e-mail pour confirmer votre adresse.",
            ], 201);
        }

        $validated = $request->validated();

        $user = User::create([
            "name" => $validated["name"],
            "email" => $validated["email"],
            "password" => $validated["password"],
        ]);

        // declenche l envoi de l e-mail de verification via la notification
        // laravel standard, deja compatible avec resend/brevo une fois
        // le mailer configure en production
        event(new Registered($user));

        return response()->json([
            "message" => "Compte cree. Verifiez votre boite e-mail pour confirmer votre adresse.",
            "data" => new UserResource($user),
        ], 201);
    }
}
