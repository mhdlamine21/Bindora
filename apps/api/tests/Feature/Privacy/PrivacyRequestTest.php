<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\PrivacyRequest;
use App\Models\User;
use Illuminate\Support\Facades\RateLimiter;

it("permet a un visiteur de soumettre une demande privacy sans compte", function () {
    $organization = Organization::factory()->create(["slug" => "institut-demo-thies"]);

    $response = $this->postJson("/api/v1/public/privacy-requests", [
        "requester_email" => "visiteur@example.test",
        "type" => "deletion",
        "message" => "Merci de supprimer mes donnees.",
    ], ["Host" => "institut-demo-thies.bindora.test"]);

    $response->assertCreated();
    $this->assertDatabaseHas("privacy_requests", [
        "requester_email" => "visiteur@example.test",
        "type" => "deletion",
        "status" => "received",
    ]);
});

it("ne cree aucune demande privacy si le honeypot anti-spam est rempli", function () {
    Organization::factory()->create(["slug" => "institut-demo-thies"]);

    $response = $this->postJson("/api/v1/public/privacy-requests", [
        "requester_email" => "robot@example.test",
        "type" => "access",
        "website" => "http://spam.example",
    ], ["Host" => "institut-demo-thies.bindora.test"]);

    $response->assertCreated();
    $this->assertDatabaseMissing("privacy_requests", ["requester_email" => "robot@example.test"]);
});

it("limite le nombre de demandes privacy publiques par ip, oubli corrige avant cloture mvp", function () {
    RateLimiter::clear("privacy-request");
    Organization::factory()->create(["slug" => "institut-demo-thies"]);

    for ($i = 0; $i < 5; $i++) {
        $this->postJson("/api/v1/public/privacy-requests", [
            "requester_email" => "visiteur{$i}@example.test",
            "type" => "access",
        ], ["Host" => "institut-demo-thies.bindora.test"])->assertCreated();
    }

    $response = $this->postJson("/api/v1/public/privacy-requests", [
        "requester_email" => "visiteur-en-trop@example.test",
        "type" => "access",
    ], ["Host" => "institut-demo-thies.bindora.test"]);

    $response->assertStatus(429);
});

it("empeche un editor d acceder au privacy center", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "editor",
    ]);

    $this->actingAs($user);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->getJson("/api/v1/privacy-requests");

    $response->assertForbidden();
});

it("permet a un organization_admin de consulter et traiter les demandes", function () {
    $organization = Organization::factory()->create();
    $admin = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $admin->id,
    ]);

    $privacyRequest = PrivacyRequest::factory()->create(["organization_id" => $organization->id]);

    $this->actingAs($admin);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $this->getJson("/api/v1/privacy-requests")->assertOk();

    $response = $this->patchJson("/api/v1/privacy-requests/{$privacyRequest->id}/status", [
        "status" => "in_progress",
    ]);

    $response->assertOk();
    expect($privacyRequest->fresh()->status)->toBe("in_progress");
    expect($privacyRequest->fresh()->handled_by)->toBe($admin->id);
});

it("empeche un organization_admin de voir les demandes d une autre organisation", function () {
    $organizationA = Organization::factory()->create();
    $organizationB = Organization::factory()->create();

    PrivacyRequest::factory()->create([
        "organization_id" => $organizationA->id,
        "requester_email" => "secret@institut-demo.test",
    ]);

    $adminB = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organizationB->id,
        "user_id" => $adminB->id,
    ]);

    $this->actingAs($adminB);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organizationB->id]);

    $response = $this->getJson("/api/v1/privacy-requests");

    $response->assertOk();
    $emails = collect($response->json("data"))->pluck("requester_email");
    expect($emails)->not->toContain("secret@institut-demo.test");
});
