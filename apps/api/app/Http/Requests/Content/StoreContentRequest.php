<?php

namespace App\Http\Requests\Content;

use App\Support\Tenancy\TenancyContext;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can("create", \App\Models\Content::class);
    }

    public function rules(): array
    {
        $organizationId = app(TenancyContext::class)->organization()->id;

        return [
            "type" => ["required", Rule::in(["article", "page", "annonce", "evenement"])],
            "title" => ["required", "string", "max:255"],
            "slug" => [
                "required",
                "string",
                "max:255",
                "alpha_dash",
                Rule::unique("contents", "slug")->where("organization_id", $organizationId),
            ],
            "excerpt" => ["nullable", "string", "max:500"],
            "content" => ["nullable", "array"],
            "cover_image_path" => ["nullable", "string", "max:2048"],
            "category_id" => [
                "nullable",
                "integer",
                Rule::exists("categories", "id")->where("organization_id", $organizationId),
            ],
            "tags" => ["nullable", "array"],
            "tags.*" => [
                "integer",
                Rule::exists("tags", "id")->where("organization_id", $organizationId),
            ],
            "language" => ["nullable", "string", "max:5"],
            "seo_title" => ["nullable", "string", "max:255"],
            "seo_description" => ["nullable", "string", "max:500"],
            "scheduled_at" => ["nullable", "date"],
        ];
    }

    public function messages(): array
    {
        return [
            "title.required" => "Merci de donner un titre a ce contenu.",
            "slug.unique" => "Cette adresse est deja utilisee par un autre contenu de votre organisation.",
            "slug.alpha_dash" => "L adresse ne peut contenir que des lettres, chiffres et tirets.",
        ];
    }
}
