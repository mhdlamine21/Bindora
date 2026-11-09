<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            "name" => ["required", "string", "max:255"],
            "email" => [
                "required",
                "string",
                "email",
                "max:255",
                Rule::unique("users", "email")->ignore($user->id),
            ],
        ]);

        $user->update($validated);

        return response()->json([
            "message" => "Profil mis a jour.",
            "data" => new UserResource($user->fresh()),
        ]);
    }

    public function updatePassword(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            "current_password" => ["required", "string"],
            "password" => ["required", "string", "confirmed", Password::min(8)],
        ]);

        if (! Hash::check($validated["current_password"], $user->password)) {
            return response()->json([
                "message" => "Le mot de passe actuel est incorrect.",
                "errors" => [
                    "current_password" => ["Le mot de passe actuel est incorrect."],
                ],
            ], 422);
        }

        $user->update([
            "password" => $validated["password"],
        ]);

        return response()->json([
            "message" => "Mot de passe modifie avec succes.",
        ]);
    }
}

