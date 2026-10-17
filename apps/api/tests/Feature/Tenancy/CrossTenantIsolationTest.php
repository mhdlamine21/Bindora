<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

// ce test est le plus critique du projet bindora entier
// un utilisateur de l organisation a ne doit jamais pouvoir acceder
// aux donnees de l organisation b, quel que soit le point d entree

it("empeche un membre de l organisation a de lister les membres de l organisation b", function () {
    $organizationA = Organization::factory()->create(["slug" => "institut-demo-thies"]);
    $organizationB = Organization::factory()->create(["slug" => "association-jappo"]);

    $userA = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organizationA->id,
        "user_id" => $userA->id,
    ]);

    $userB = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organizationB->id,
        "user_id" => $userB->id,
    ]);

    // userA se connecte et selectionne son organisation active
    $this->actingAs($userA);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organizationA->id]);

    $response = $this->getJson("/api/v1/memberships");

    $response->assertOk();
    $emails = collect($response->json("data"))->pluck("user.email");

    // seul l e-mail de userA doit apparaitre, jamais celui de userB
    expect($emails)->toContain($userA->email);
    expect($emails)->not->toContain($userB->email);
});

it("refuse a un membre de l organisation b de changer un role dans l organisation a", function () {
    $organizationA = Organization::factory()->create();
    $organizationB = Organization::factory()->create();

    $userA = User::factory()->create();
    $membershipA = Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organizationA->id,
        "user_id" => $userA->id,
    ]);

    $userB = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organizationB->id,
        "user_id" => $userB->id,
    ]);

    // userB tente d agir sur une appartenance de l organisation a
    // alors que son organisation active est l organisation b
    $this->actingAs($userB);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organizationB->id]);

    $response = $this->patchJson("/api/v1/memberships/{$membershipA->id}/role", [
        "role" => "editor",
    ]);

    // le global scope rend la ressource introuvable pour userB, pas 403
    // c est le comportement attendu du route model binding scope
    $response->assertNotFound();

    expect($membershipA->fresh()->role)->toBe("organization_admin");
});

it("empeche un visiteur non authentifie d acceder a une organisation inexistante sans fuite d information", function () {
    $response = $this->getJson("/api/v1/memberships", [
        "Host" => "organisation-inexistante.bindora.test",
    ]);

    // aucune fuite d information sur l existence ou non de l organisation
    $response->assertUnauthorized();
});
