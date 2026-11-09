<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrganizationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            "id" => $this->id,
            "name" => $this->name,
            "slug" => $this->slug,
            "sector" => $this->sector,
            "timezone" => $this->timezone,
            "logo_path" => $this->logo_path,
            "primary_color" => $this->primary_color,
            "created_at" => $this->created_at,
        ];
    }
}
