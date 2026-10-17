<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PrivacyRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "requester_email" => $this->requester_email,
            "type" => $this->type,
            "message" => $this->message,
            "status" => $this->status,
            "handled_by" => new UserResource($this->whenLoaded("handledByUser")),
            "handled_at" => $this->handled_at,
            "created_at" => $this->created_at,
        ];
    }
}
