<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        // l inscription est ouverte a tous, aucune autorisation prealable requise
        return true;
    }

    public function rules(): array
    {
        return [
            "name" => ["required", "string", "max:255"],
            "email" => ["required", "string", "email", "max:255", "unique:users,email"],
            "password" => ["required", "confirmed", Password::min(10)->mixedCase()->numbers()],
        ];
    }

    // messages humains, precis, non techniques, exigence ux du document
    public function messages(): array
    {
        return [
            "name.required" => "Merci d indiquer votre nom.",
            "email.required" => "Merci d indiquer une adresse e-mail.",
            "email.email" => "Cette adresse e-mail ne semble pas valide.",
            "email.unique" => "Un compte existe deja avec cette adresse e-mail.",
            "password.confirmed" => "Les deux mots de passe ne correspondent pas.",
            "password.min" => "Le mot de passe doit contenir au moins 10 caracteres.",
        ];
    }
}
