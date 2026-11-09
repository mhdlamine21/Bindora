<?php

namespace App\Http\Requests\Content;

use App\Support\Tenancy\TenancyContext;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can("update", $this->route("content"));
    }

    public function rules(): array
    {
        $organizationId = app(TenancyContext::class)->organization()->id;
        $contentId = $this->route("content")->id;

        return [
            "type" => ["sometimes", Rule::in(["article", "page", "annonce", "evenement"])],
            "title" => ["sometimes", "string", "max:255"],
            "slug" => [
                "sometimes",
                "string",
                "max:255",
                "alpha_dash",
                Rule::unique("contents", "slug")
                    ->where("organization_id", $organizationId)
                    ->ignore($contentId),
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
}
