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

            // url signee temporaire generee a la demande, jamais une url
            // permanente stockee en base, exigence securite explicite
            // utilise le disque reellement associe au media, prive ou public
            "url" => Storage::disk($this->disk)->temporaryUrl(
                $this->disk_path,
                now()->addHour()
            ),

            "uploader" => new UserResource($this->whenLoaded("uploader")),
            "created_at" => $this->created_at,
        ];
    }
}
