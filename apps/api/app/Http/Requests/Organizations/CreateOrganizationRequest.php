<?php

namespace App\Http\Requests\Organizations;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateOrganizationRequest extends FormRequest
{
    public function authorize(): bool
    {
        // tout utilisateur authentifie peut creer une organisation
        // a l onboarding, verifie par le middleware auth:sanctum
        return true;
    }

    public function rules(): array
    {
        return [
            "name" => ["required", "string", "max:255"],
            "slug" => [
                "required",
                "string",
                "max:63",
                "alpha_dash",
                Rule::unique("organizations", "slug"),
            ],
            "sector" => ["nullable", "string", "max:255"],
            "timezone" => ["nullable", "string", "timezone"],
        ];
    }

    public function messages(): array
    {
        return [
            "name.required" => "Merci d indiquer le nom de votre organisation.",
            "slug.required" => "Merci de choisir une adresse pour votre organisation.",
            "slug.alpha_dash" => "L adresse ne peut contenir que des lettres, chiffres et tirets.",
            "slug.unique" => "Cette adresse est deja utilisee par une autre organisation.",
        ];
    }
}
