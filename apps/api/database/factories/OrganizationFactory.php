<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class OrganizationFactory extends Factory
{
    protected $model = \App\Models\Organization::class;

    public function definition(): array
    {
        $name = fake()->company();

        return [
            "name" => $name,
            "slug" => Str::slug($name) . "-" . fake()->unique()->randomNumber(4),
            "sector" => fake()->randomElement(["education", "ong", "media", "entreprise"]),
            "timezone" => "Africa/Dakar",
        ];
    }
}
