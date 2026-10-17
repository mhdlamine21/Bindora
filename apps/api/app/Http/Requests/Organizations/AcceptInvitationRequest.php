<?php

namespace App\Http\Requests\Organizations;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class AcceptInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        // ouverte a tous, le token lui meme fait office d autorisation
        return true;
    }

    public function rules(): array
    {
        return [
            "token" => ["required", "string"],
            "password" => ["required", "confirmed", Password::min(10)->mixedCase()->numbers()],
        ];
    }

    public function messages(): array
    {
        return [
            "token.required" => "Lien d invitation invalide.",
            "password.min" => "Le mot de passe doit contenir au moins 10 caracteres.",
            "password.confirmed" => "Les deux mots de passe ne correspondent pas.",
        ];
    }
}
