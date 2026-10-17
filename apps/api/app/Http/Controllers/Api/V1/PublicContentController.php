<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContentResource;
use App\Models\Content;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicContentController extends Controller
{
    // liste publique, filtre toujours explicite sur published, jamais
    // un contenu non publie ne doit fuiter ici, quel que soit le cache
    // applique plus tard, regle rappelee dans docs/architecture/caching.md
    public function index(Request $request): JsonResponse
    {
        $query = Content::query()
            ->where("status", "published")
            ->where("published_at", "<=", now())
            ->with(["author", "category", "tags"]);

        if ($request->filled("type")) {
            $query->where("type", $request->string("type"));
        }

        if ($request->filled("category")) {
            $query->whereHas("category", fn ($q) => $q->where("slug", $request->string("category")));
        }

        if ($request->filled("search")) {
            $query->where("title", "like", "%" . $request->string("search") . "%");
        }

        $contents = $query->orderByDesc("published_at")->paginate(12);

        return response()->json([
            "data" => ContentResource::collection($contents),
            "meta" => [
                "current_page" => $contents->currentPage(),
                "last_page" => $contents->lastPage(),
                "total" => $contents->total(),
            ],
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $content = Content::query()
            ->where("slug", $slug)
            ->where("status", "published")
            ->where("published_at", "<=", now())
            ->with(["author", "category", "tags"])
            ->first();

        if ($content === null) {
            // meme reponse generique qu une organisation introuvable,
            // pas de distinction entre brouillon existant et contenu
            // inexistant pour ne pas fuiter d information
            return response()->json(["message" => "Contenu introuvable."], 404);
        }

        return response()->json(["data" => new ContentResource($content)]);
    }

    public function categories(): JsonResponse
    {
        $categories = \App\Models\Category::query()
            ->whereHas("contents", fn ($q) => $q->where("status", "published"))
            ->get(["id", "name", "slug"]);

        return response()->json(["data" => $categories]);
    }
}
