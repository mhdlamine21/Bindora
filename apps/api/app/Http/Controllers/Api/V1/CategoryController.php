<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::query()->orderBy("name")->get();

        return response()->json([
            "data" => CategoryResource::collection($categories),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $organizationId = app(TenancyContext::class)->organization()->id;

        $validated = $request->validate([
            "name" => ["required", "string", "max:120"],
            "slug" => [
                "nullable",
                "string",
                "max:120",
                "alpha_dash",
                Rule::unique("categories", "slug")->where("organization_id", $organizationId),
            ],
            "parent_id" => [
                "nullable",
                "integer",
                Rule::exists("categories", "id")->where("organization_id", $organizationId),
            ],
        ]);

        $slug = $validated["slug"] ?? Str::slug($validated["name"]);
        if ($slug === "") {
            $slug = "categorie-" . Str::lower(Str::random(6));
        }

        // Evite les collisions de slug auto-genere au sein de la meme organisation
        if (Category::where("slug", $slug)->exists()) {
            $slug .= "-" . Str::lower(Str::random(4));
        }

        $category = Category::create([
            "name" => $validated["name"],
            "slug" => $slug,
            "parent_id" => $validated["parent_id"] ?? null,
        ]);

        return response()->json([
            "message" => "Categorie creee.",
            "data" => new CategoryResource($category),
        ], 201);
    }

    public function destroy(Category $category): JsonResponse
    {
        $category->delete();

        return response()->json(["message" => "Categorie supprimee."]);
    }
}

