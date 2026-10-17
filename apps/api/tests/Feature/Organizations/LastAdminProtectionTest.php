<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

it("empeche de retirer le dernier organization_admin", function () {
    $organization = Organization::factory()->create();

    $admin = User::factory()->create();
    $adminMembership = Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $admin->id,
    ]);

    $this->actingAs($admin);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->deleteJson("/api/v1/memberships/{$adminMembership->id}");

    $response->assertForbidden();
    expect(Membership::find($adminMembership->id))->not->toBeNull();
});

it("empeche de retrograder le dernier organization_admin vers un autre role", function () {
    $organization = Organization::factory()->create();

    $admin = User::factory()->create();
    $adminMembership = Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $admin->id,
    ]);

    $this->actingAs($admin);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->patchJson("/api/v1/memberships/{$adminMembership->id}/role", [
        "role" => "editor",
    ]);

    $response->assertForbidden();
    expect($adminMembership->fresh()->role)->toBe("organization_admin");
});

it("autorise le retrait d un organization_admin s il en reste un autre", function () {
    $organization = Organization::factory()->create();

    $adminOne = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $adminOne->id,
    ]);

    $adminTwo = User::factory()->create();
    $membershipTwo = Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $adminTwo->id,
    ]);

    $this->actingAs($adminOne);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $response = $this->deleteJson("/api/v1/memberships/{$membershipTwo->id}");

    $response->assertOk();
    expect(Membership::find($membershipTwo->id))->toBeNull();
});
