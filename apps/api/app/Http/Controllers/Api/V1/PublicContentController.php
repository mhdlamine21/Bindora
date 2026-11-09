<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ContentResource;
use App\Http\Resources\OrganizationResource;
use App\Models\Content;
use App\Models\MediaAsset;
use App\Support\Tenancy\TenancyContext;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class PublicContentController extends Controller
{
    public function __construct(
        private readonly TenancyContext $tenancyContext
    ) {
    }

    // retourne les metadonnees publiques de l organisation active
    // pour l affichage dynamique du nom, secteur et branding sur public-web et CodeZoneSN
    public function organization(): JsonResponse
    {
        $organization = $this->tenancyContext->organization();

        return response()->json([
            "data" => new OrganizationResource($organization),
        ]);
    }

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

        if ($request->filled("tag")) {
            $query->whereHas("tags", fn ($q) => $q->where("slug", $request->string("tag")));
        }

        if ($request->filled("search")) {
            $search = (string) $request->string("search");
            $query->where(function ($q) use ($search) {
                $q->where("title", "like", "%" . $search . "%")
                    ->orWhere("excerpt", "like", "%" . $search . "%");
            });
        }

        $perPage = min(50, max(1, (int) $request->integer("per_page", 12)));
        $contents = $query->orderByDesc("published_at")->paginate($perPage);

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
            ->orderBy("name")
            ->get(["id", "name", "slug"]);

        return response()->json(["data" => $categories]);
    }

    public function tags(): JsonResponse
    {
        $tags = \App\Models\Tag::query()
            ->whereHas("contents", fn ($q) => $q->where("status", "published"))
            ->orderBy("name")
            ->get(["id", "name", "slug"]);

        return response()->json(["data" => $tags]);
    }

    // sert un fichier media public de maniere perenne (images d articles et couvertures)
    public function media(int $id): Response
    {
        $asset = MediaAsset::withoutGlobalScopes()
            ->whereNull("deleted_at")
            ->find($id);

        if ($asset === null || ! Storage::disk($asset->disk)->exists($asset->disk_path)) {
            abort(404);
        }

        return Storage::disk($asset->disk)->response(
            $asset->disk_path,
            $asset->original_filename,
            [
                "Content-Type" => $asset->mime_type,
                "Cache-Control" => "public, max-age=86400",
            ]
        );
    }
}
