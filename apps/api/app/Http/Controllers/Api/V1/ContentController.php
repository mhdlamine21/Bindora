<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Content\StoreContentRequest;
use App\Http\Requests\Content\TransitionContentRequest;
use App\Http\Requests\Content\UpdateContentRequest;
use App\Http\Resources\ContentResource;
use App\Http\Resources\WorkflowActionResource;
use App\Models\Content;
use App\Support\Workflow\ContentWorkflow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function __construct(
        private readonly ContentWorkflow $workflow
    ) {
    }

    // liste avec recherche et filtres, decision du grill : should-have
    // avance au mvp car trivial a ajouter au datatable deja prevu
    public function index(Request $request): JsonResponse
    {
        $this->authorize("viewAny", Content::class);

        $query = Content::query()->with(["author", "category", "tags"]);

        if ($request->filled("search")) {
            $query->where("title", "like", "%" . $request->string("search") . "%");
        }

        if ($request->filled("status")) {
            $query->where("status", $request->string("status"));
        }

        if ($request->filled("type")) {
            $query->where("type", $request->string("type"));
        }

        if ($request->filled("category_id")) {
            $query->where("category_id", $request->integer("category_id"));
        }

        $contents = $query->orderByDesc("updated_at")->paginate(20);

        return response()->json([
            "data" => ContentResource::collection($contents),
            "meta" => [
                "current_page" => $contents->currentPage(),
                "last_page" => $contents->lastPage(),
                "total" => $contents->total(),
            ],
        ]);
    }

    public function store(StoreContentRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $content = Content::create([
            "author_id" => $request->user()->id,
            "category_id" => $validated["category_id"] ?? null,
            "type" => $validated["type"],
            "title" => $validated["title"],
            "slug" => $validated["slug"],
            "excerpt" => $validated["excerpt"] ?? null,
            "content" => $validated["content"] ?? null,
            "cover_image_path" => $validated["cover_image_path"] ?? null,
            "language" => $validated["language"] ?? "fr",
            "seo_title" => $validated["seo_title"] ?? null,
            "seo_description" => $validated["seo_description"] ?? null,
            "scheduled_at" => $validated["scheduled_at"] ?? null,
        ]);

        if (! empty($validated["tags"])) {
            $content->tags()->sync($validated["tags"]);
        }

        return response()->json([
            "message" => "Brouillon cree.",
            "data" => new ContentResource($content->load(["author", "category", "tags"])),
        ], 201);
    }

    public function show(Content $content): JsonResponse
    {
        $this->authorize("view", $content);

        return response()->json([
            "data" => new ContentResource($content->load(["author", "category", "tags"])),
        ]);
    }

    public function update(UpdateContentRequest $request, Content $content): JsonResponse
    {
        $validated = $request->validated();

        $content->update(collect($validated)->except("tags")->toArray());

        if (array_key_exists("tags", $validated)) {
            $content->tags()->sync($validated["tags"] ?? []);
        }

        return response()->json([
            "message" => "Contenu mis a jour.",
            "data" => new ContentResource($content->fresh(["author", "category", "tags"])),
        ]);
    }

    public function destroy(Content $content): JsonResponse
    {
        $this->authorize("delete", $content);

        $content->delete();

        return response()->json(["message" => "Contenu supprime."]);
    }

    // endpoint unique de transition, delegue entierement a contentworkflow
    // le controleur ne connait aucune regle de role par transition
    public function transition(TransitionContentRequest $request, Content $content): JsonResponse
    {
        $validated = $request->validated();

        try {
            $content = $this->workflow->transition(
                $content,
                $validated["to"],
                $request->user(),
                $validated["comment"] ?? null
            );
        } catch (\App\Exceptions\Workflow\InvalidTransitionException $exception) {
            return response()->json(["message" => "Cette transition n est pas possible depuis l etat actuel."], 422);
        } catch (\App\Exceptions\Workflow\UnauthorizedTransitionException $exception) {
            return response()->json(["message" => "Votre role ne permet pas cette action."], 403);
        }

        return response()->json([
            "message" => "Contenu passe a l etat {$content->status}.",
            "data" => new ContentResource($content),
        ]);
    }

    public function workflowHistory(Content $content): JsonResponse
    {
        $this->authorize("view", $content);

        return response()->json([
            "data" => WorkflowActionResource::collection($content->workflowActions()->with("user")->get()),
        ]);
    }

    // actions groupees, mvp leger comme decide au grill : uniquement
    // archiver ou publier, pas de generalisation excessive
    public function bulkTransition(Request $request): JsonResponse
    {
        $request->validate([
            "content_ids" => ["required", "array"],
            "content_ids.*" => ["integer"],
            "to" => ["required", "in:published,archived"],
        ]);

        $results = ["succeeded" => [], "failed" => []];

        $contents = Content::whereIn("id", $request->input("content_ids"))->get();

        foreach ($contents as $content) {
            try {
                $this->authorize("transition", $content);
                $this->workflow->transition($content, $request->string("to"), $request->user());
                $results["succeeded"][] = $content->id;
            } catch (\Throwable) {
                $results["failed"][] = $content->id;
            }
        }

        return response()->json(["data" => $results]);
    }
}
