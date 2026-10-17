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
            "category_id" => ["nullable", "integer", "exists:categories,id"],
            "tags" => ["nullable", "array"],
            "tags.*" => ["integer", "exists:tags,id"],
            "seo_title" => ["nullable", "string", "max:255"],
            "seo_description" => ["nullable", "string", "max:500"],
            "scheduled_at" => ["nullable", "date"],
        ];
    }
}
