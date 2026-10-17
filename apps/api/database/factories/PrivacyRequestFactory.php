<?php

namespace Database\Factories;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Factories\Factory;

class PrivacyRequestFactory extends Factory
{
    protected $model = \App\Models\PrivacyRequest::class;

    public function definition(): array
    {
        return [
            "organization_id" => Organization::factory(),
            "requester_email" => fake()->safeEmail(),
            "type" => "access",
            "status" => "received",
        ];
    }
}
