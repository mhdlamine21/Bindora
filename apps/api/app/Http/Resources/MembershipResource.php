<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MembershipResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "role" => $this->role,
            "is_pending" => $this->isPending(),
            "invited_at" => $this->invited_at,
            "accepted_at" => $this->accepted_at,
            "user" => new UserResource($this->whenLoaded("user")),
        ];
    }
}
