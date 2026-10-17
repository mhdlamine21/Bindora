<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkflowActionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "from_status" => $this->from_status,
            "to_status" => $this->to_status,
            "comment" => $this->comment,
            "user" => new UserResource($this->whenLoaded("user")),
            "created_at" => $this->created_at,
        ];
    }
}
