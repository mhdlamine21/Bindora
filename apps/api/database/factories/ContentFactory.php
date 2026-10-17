<?php

namespace Database\Factories;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ContentFactory extends Factory
{
    protected $model = \App\Models\Content::class;

    public function definition(): array
    {
        $title = fake()->sentence(4);

        return [
            "organization_id" => Organization::factory(),
            "author_id" => User::factory(),
            "type" => "article",
            "title" => $title,
            "slug" => \Illuminate\Support\Str::slug($title) . "-" . fake()->unique()->randomNumber(4),
            "excerpt" => fake()->sentence(),
            "content" => ["type" => "doc", "content" => []],
            "status" => "draft",
            "language" => "fr",
        ];
    }

    public function status(string $status): static
    {
        return $this->state(fn (array $attributes) => ["status" => $status]);
    }
}
