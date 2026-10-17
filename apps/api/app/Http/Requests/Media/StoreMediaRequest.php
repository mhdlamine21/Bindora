<?php

namespace App\Http\Requests\Media;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can("create", \App\Models\MediaAsset::class);
    }

    public function rules(): array
    {
        return [
            // taille max en ko, 10 mo images / 20 mo pdf par defaut,
            // valeurs configurables, decision actee en revue securite
            "file" => [
                "required",
                "file",
                "mimes:jpg,jpeg,png,webp,pdf",
                "max:" . env("MEDIA_MAX_SIZE_KB", 20480),
            ],
            "alt_text" => ["nullable", "string", "max:255"],
            "visibility" => ["nullable", Rule::in(["private", "public"])],
        ];
    }

    // regle metier supplementaire : alt_text obligatoire des que le
    // media est destine a etre publie, exigence explicite du document
    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($this->input("visibility") === "public" && ! $this->filled("alt_text")) {
                $validator->errors()->add(
                    "alt_text",
                    "Le texte alternatif est obligatoire pour un media destine a etre publie."
                );
            }
        });
    }

    public function messages(): array
    {
        return [
            "file.required" => "Merci de selectionner un fichier.",
            "file.mimes" => "Ce type de fichier n est pas autorise.",
            "file.max" => "Ce fichier depasse la taille maximale autorisee.",
        ];
    }
}
