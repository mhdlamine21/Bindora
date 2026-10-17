<?php

namespace App\Http\Requests\Privacy;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePrivacyRequestRequest extends FormRequest
{
    public function authorize(): bool
    {
        // ouverte a tous, meme sans compte, exigence explicite du document
        return true;
    }

    public function rules(): array
    {
        return [
            "requester_email" => ["required", "email"],
            "type" => ["required", Rule::in(["access", "rectification", "deletion", "objection"])],
            "message" => ["nullable", "string", "max:2000"],
        ];
    }

    public function messages(): array
    {
        return [
            "requester_email.required" => "Merci d indiquer votre adresse e-mail.",
            "type.required" => "Merci de preciser le type de votre demande.",
        ];
    }
}
