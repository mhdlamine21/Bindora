<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class TagController extends Controller
{
    public function index(): JsonResponse
    {
        $tags = Tag::query()->orderBy("name")->get();

        return response()->json([
            "data" => TagResource::collection($tags),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $organizationId = app(TenancyContext::class)->organization()->id;

        $validated = $request->validate([
            "name" => ["required", "string", "max:80"],
            "slug" => [
                "nullable",
                "string",
                "max:80",
                "alpha_dash",
                Rule::unique("tags", "slug")->where("organization_id", $organizationId),
            ],
        ]);

        $slug = $validated["slug"] ?? Str::slug($validated["name"]);
        if ($slug === "") {
            $slug = "tag-" . Str::lower(Str::random(6));
        }

        $existing = Tag::where("slug", $slug)->first();
        if ($existing !== null) {
            return response()->json([
                "message" => "Tag existant recupere.",
                "data" => new TagResource($existing),
            ]);
        }

        $tag = Tag::create([
            "name" => $validated["name"],
            "slug" => $slug,
        ]);

        return response()->json([
            "message" => "Tag cree.",
            "data" => new TagResource($tag),
        ], 201);
    }

    public function destroy(Tag $tag): JsonResponse
    {
        $tag->delete();

        return response()->json(["message" => "Tag supprime."]);
    }
}

