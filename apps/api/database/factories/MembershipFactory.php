<?php

namespace Database\Factories;

use App\Models\Organization;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class MembershipFactory extends Factory
{
    protected $model = \App\Models\Membership::class;

    public function definition(): array
    {
        return [
            "organization_id" => Organization::factory(),
            "user_id" => User::factory(),
            "role" => "editor",
            "accepted_at" => now(),
        ];
    }

    public function organizationAdmin(): static
    {
        return $this->state(fn (array $attributes) => ["role" => "organization_admin"]);
    }

    public function pending(): static
    {
        return $this->state(fn (array $attributes) => [
            "accepted_at" => null,
            "invitation_token" => \Illuminate\Support\Str::random(40),
            "invited_at" => now(),
            "invitation_expires_at" => now()->addDays(7),
        ]);
    }
}
