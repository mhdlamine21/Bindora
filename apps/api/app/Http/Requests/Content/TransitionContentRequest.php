<?php

namespace App\Http\Requests\Content;

use Illuminate\Foundation\Http\FormRequest;

class TransitionContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can("transition", $this->route("content"));
    }

    public function rules(): array
    {
        return [
            "to" => [
                "required",
                "in:in_review,changes_requested,approved,scheduled,published,archived",
            ],
            "comment" => ["nullable", "string", "max:2000"],
        ];
    }

    public function messages(): array
    {
        return [
            "to.required" => "Merci d indiquer le nouvel etat souhaite.",
            "to.in" => "Cet etat n existe pas.",
        ];
    }
}
