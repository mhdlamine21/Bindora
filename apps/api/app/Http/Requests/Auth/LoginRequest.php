<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            "email" => ["required", "string", "email"],
            "password" => ["required", "string"],
        ];
    }

    public function messages(): array
    {
        return [
            "email.required" => "Merci d indiquer votre adresse e-mail.",
            "password.required" => "Merci d indiquer votre mot de passe.",
        ];
    }
}
