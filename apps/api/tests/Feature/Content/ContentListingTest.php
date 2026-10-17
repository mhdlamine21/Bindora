<?php

use App\Models\Content;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

it("filtre la liste des contenus par statut", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "editor",
    ]);

    Content::factory()->status("draft")->create(["organization_id" => $organization->id]);
    Content::factory()->status("published")->create(["organization_id" => $organization->id]);

    $this->actingAs($user);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->getJson("/api/v1/contents?status=published");

    $response->assertOk();
    expect($response->json("data"))->toHaveCount(1);
});

it("recherche les contenus par titre", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "editor",
    ]);

    Content::factory()->create(["organization_id" => $organization->id, "title" => "Rentree scolaire 2026"]);
    Content::factory()->create(["organization_id" => $organization->id, "title" => "Autre sujet"]);

    $this->actingAs($user);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->getJson("/api/v1/contents?search=Rentree");

    $response->assertOk();
    expect($response->json("data"))->toHaveCount(1);
});

it("archive plusieurs contenus publies via l action groupee", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "organization_admin",
    ]);

    $contentOne = Content::factory()->status("published")->create(["organization_id" => $organization->id]);
    $contentTwo = Content::factory()->status("published")->create(["organization_id" => $organization->id]);

    $this->actingAs($user);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->postJson("/api/v1/contents/bulk-transition", [
        "content_ids" => [$contentOne->id, $contentTwo->id],
        "to" => "archived",
    ]);

    $response->assertOk();
    expect($contentOne->fresh()->status)->toBe("archived");
    expect($contentTwo->fresh()->status)->toBe("archived");
});
