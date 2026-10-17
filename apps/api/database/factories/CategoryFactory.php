<?php

namespace Database\Factories;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

class CategoryFactory extends Factory
{
    protected $model = \App\Models\Category::class;

    public function definition(): array
    {
        $name = fake()->word();

        return [
            "organization_id" => Organization::factory(),
            "name" => $name,
            "slug" => \Illuminate\Support\Str::slug($name) . "-" . fake()->unique()->randomNumber(4),
        ];
    }
}
