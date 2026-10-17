<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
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
            "published_at" => $this->published_at,
            "scheduled_at" => $this->scheduled_at,
            "author" => new UserResource($this->whenLoaded("author")),
            "category" => new CategoryResource($this->whenLoaded("category")),
            "tags" => TagResource::collection($this->whenLoaded("tags")),
            "created_at" => $this->created_at,
            "updated_at" => $this->updated_at,
        ];
    }
}
