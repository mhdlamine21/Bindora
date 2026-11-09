<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isPublicRoute = $request->is("api/v1/public/*");

        return [
            "id" => $this->id,
            "type" => $this->type,
            "title" => $this->title,
            "slug" => $this->slug,
            "excerpt" => $this->excerpt,
            "content" => $this->content,
            "status" => $this->status,
            "cover_image_path" => $this->cover_image_path,
            "language" => $this->language,
            "seo_title" => $this->seo_title,
            "seo_description" => $this->seo_description,
            "reading_time" => $this->estimateReadingTime($this->content, $this->excerpt),
            "published_at" => $this->published_at,
            "scheduled_at" => $this->scheduled_at,
            // sur les routes publiques, on n expose jamais l adresse e-mail privee de l auteur
            "author" => $this->whenLoaded("author", function () use ($isPublicRoute) {
                if ($isPublicRoute) {
                    return [
                        "id" => $this->author->id,
                        "name" => $this->author->name,
                    ];
                }

                return new UserResource($this->author);
            }),
            "category" => new CategoryResource($this->whenLoaded("category")),
            "tags" => TagResource::collection($this->whenLoaded("tags")),
            "created_at" => $this->created_at,
            "updated_at" => $this->updated_at,
        ];
    }

    // calcule le temps de lecture estime en minutes (base 200 mots/min)
    private function estimateReadingTime(mixed $content, ?string $excerpt): int
    {
        $text = ($excerpt ?? "") . " " . $this->extractPlainText($content);
        $words = array_filter(preg_split('/\s+/u', trim($text)) ?: []);

        return max(1, (int) ceil(count($words) / 200));
    }

    private function extractPlainText(mixed $node): string
    {
        if (! is_array($node)) {
            return "";
        }

        $chunks = [];
        if (isset($node["text"]) && is_string($node["text"])) {
            $chunks[] = $node["text"];
        }

        if (isset($node["content"]) && is_array($node["content"])) {
            foreach ($node["content"] as $child) {
                $chunks[] = $this->extractPlainText($child);
            }
        }

        return implode(" ", $chunks);
    }
}
