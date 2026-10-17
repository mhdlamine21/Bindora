<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

it("supprime un compte sans aucune organisation en le confirmant par mot de passe", function () {
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);

    $response = $this->actingAs($user)->deleteJson("/api/v1/me", [
        "password" => "MotDePasse2026",
    ]);

    $response->assertOk();
    expect($user->fresh()->isAnonymized())->toBeTrue();
    $this->assertGuest();
});

it("rejette la suppression avec un mot de passe incorrect", function () {
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);

    $response = $this->actingAs($user)->deleteJson("/api/v1/me", [
        "password" => "mauvais-mot-de-passe",
    ]);

    $response->assertUnprocessable();
    expect($user->fresh()->isAnonymized())->toBeFalse();
});

it("empeche la suppression si l utilisateur est le dernier admin d une organisation", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
    ]);

    $response = $this->actingAs($user)->deleteJson("/api/v1/me", [
        "password" => "MotDePasse2026",
    ]);

    $response->assertUnprocessable();
    expect($user->fresh()->isAnonymized())->toBeFalse();
});

it("autorise la suppression si un autre admin existe dans l organisation", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
    ]);

    $otherAdmin = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $otherAdmin->id,
    ]);

    $response = $this->actingAs($user)->deleteJson("/api/v1/me", [
        "password" => "MotDePasse2026",
    ]);

    $response->assertOk();
    expect($user->fresh()->isAnonymized())->toBeTrue();
});
