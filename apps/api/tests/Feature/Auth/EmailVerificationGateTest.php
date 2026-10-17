<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

it("empeche un compte non verifie d acceder aux routes necessitant une organisation active", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->unverified()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "editor",
    ]);

    $response = $this->actingAs($user)->getJson("/api/v1/contents");

    $response->assertForbidden();
});

it("laisse un compte verifie acceder normalement", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "editor",
    ]);

    $this->actingAs($user);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->getJson("/api/v1/contents");

    $response->assertOk();
});
