<?php

use App\Models\Membership;
use App\Models\User;

it("cree une organisation et rend son createur organization_admin", function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->postJson("/api/v1/organizations", [
        "name" => "Institut Demo Thies",
        "slug" => "institut-demo-thies",
        "sector" => "education",
        "timezone" => "Africa/Dakar",
    ]);

    $response->assertCreated();

    $this->assertDatabaseHas("organizations", ["slug" => "institut-demo-thies"]);
    $this->assertDatabaseHas("memberships", [
        "user_id" => $user->id,
        "role" => "organization_admin",
    ]);
});

it("empeche un compte non verifie de creer une organisation", function () {
    $user = User::factory()->unverified()->create();

    $response = $this->actingAs($user)->postJson("/api/v1/organizations", [
        "name" => "Organisation non verifiee",
        "slug" => "non-verifiee",
    ]);

    $response->assertForbidden();
    $this->assertDatabaseMissing("organizations", ["slug" => "non-verifiee"]);
});

it("rejette un slug d organisation deja utilise", function () {
    $user = User::factory()->create();

    $this->actingAs($user)->postJson("/api/v1/organizations", [
        "name" => "Premiere organisation",
        "slug" => "meme-slug",
    ])->assertCreated();

    $otherUser = User::factory()->create();

    $response = $this->actingAs($otherUser)->postJson("/api/v1/organizations", [
        "name" => "Deuxieme organisation",
        "slug" => "meme-slug",
    ]);

    $response->assertUnprocessable();
});
