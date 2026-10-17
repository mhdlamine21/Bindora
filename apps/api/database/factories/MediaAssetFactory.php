<?php

namespace Database\Factories;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class MediaAssetFactory extends Factory
{
    protected $model = \App\Models\MediaAsset::class;

    public function definition(): array
    {
        return [
            "organization_id" => Organization::factory(),
            "uploader_id" => User::factory(),
            "disk_path" => "media/2026/01/" . Str::ulid() . ".jpg",
            "disk" => "minio",
            "original_filename" => "photo.jpg",
            "mime_type" => "image/jpeg",
            "size_bytes" => 102400,
            "alt_text" => "photo de demonstration",
            "visibility" => "private",
        ];
    }
}
