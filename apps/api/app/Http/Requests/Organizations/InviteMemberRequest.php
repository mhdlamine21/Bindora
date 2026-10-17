<?php

namespace App\Http\Requests\Organizations;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InviteMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        // la verification reelle se fait via MembershipPolicy::invite
        // dans le controleur, pas ici
        return true;
    }

    public function rules(): array
    {
        return [
            "email" => ["required", "string", "email"],
            "role" => [
                "required",
                Rule::in([
                    "organization_admin",
                    "editor",
                    "reviewer",
                    "author",
                    "translator",
                    "analyst",
                ]),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            "email.required" => "Merci d indiquer l adresse e-mail a inviter.",
            "role.required" => "Merci de choisir un role pour ce membre.",
            "role.in" => "Ce role n existe pas.",
        ];
    }
}
