<?php

namespace App\Http\Requests\Privacy;

use Illuminate\Foundation\Http\FormRequest;

class StoreCookieConsentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            "consent_token" => ["required", "string", "max:64"],
            "preferences" => ["boolean"],
            // marketing desactive au mvp, exigence explicite du document,
            // meme si le champ est envoye il est ignore a l enregistrement
            "analytics" => ["boolean"],
        ];
    }
}
