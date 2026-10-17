<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

it("permet a un organization_admin de programmer la suppression avec periode de grace", function () {
    $organization = Organization::factory()->create();
    $admin = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $admin->id,
    ]);

    $this->actingAs($admin);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->deleteJson("/api/v1/organizations");

    $response->assertOk();

    $organization->refresh();
    expect($organization->suspended_at)->not->toBeNull();
    expect($organization->deletion_scheduled_for)->not->toBeNull();

    // jamais de suppression physique immediate, exigence explicite du grill
    $this->assertDatabaseHas("organizations", ["id" => $organization->id]);
});

it("empeche un editor de supprimer l organisation", function () {
    $organization = Organization::factory()->create();
    $editor = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $editor->id,
        "role" => "editor",
    ]);

    $this->actingAs($editor);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->deleteJson("/api/v1/organizations");

    $response->assertForbidden();
    expect(Organization::find($organization->id)->suspended_at)->toBeNull();
});

it("renvoie une organisation suspendue comme introuvable a un visiteur non authentifie", function () {
    $organization = Organization::factory()->create(["slug" => "institut-suspendu"]);
    $organization->scheduleForDeletion();

    $response = $this->getJson(
        "/api/v1/public/contents",
        ["Host" => "institut-suspendu.bindora.test"]
    );

    // reponse generique, aucune distinction avec une organisation
    // inexistante, exigence actee en revue securite
    $response->assertNotFound();
});
