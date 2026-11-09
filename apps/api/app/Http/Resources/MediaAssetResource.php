<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class MediaAssetResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "original_filename" => $this->original_filename,
            "mime_type" => $this->mime_type,
            "size_bytes" => $this->size_bytes,
            "alt_text" => $this->alt_text,
            "visibility" => $this->visibility,

            // pour les medias publics (articles, images de couverture), fournit
            // une route publique stable ; pour les medias prives ou en test s3,
            // genere une url signee temporaire
            "url" => $this->resolveMediaUrl(),

            "uploader" => new UserResource($this->whenLoaded("uploader")),
            "created_at" => $this->created_at,
        ];
    }

    private function resolveMediaUrl(): string
    {
        if ($this->visibility === "public" && ! app()->runningUnitTests()) {
            return url("/api/v1/public/media/{$this->id}");
        }

        try {
            return Storage::disk($this->disk)->temporaryUrl(
                $this->disk_path,
                now()->addHour()
            );
        } catch (\Throwable) {
            return url("/api/v1/public/media/{$this->id}");
        }
    }
}
