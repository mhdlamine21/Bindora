<?php

use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Str;

it("active un membership en attente avec un jeton valide", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->unverified()->create();
    $membership = Membership::factory()->pending()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
    ]);

    $response = $this->postJson("/api/v1/memberships/accept-invitation", [
        "token" => $membership->invitation_token,
        "password" => "NouveauMotDePasse2026",
        "password_confirmation" => "NouveauMotDePasse2026",
    ]);

    $response->assertOk();

    $membership->refresh();
    expect($membership->accepted_at)->not->toBeNull();
    expect($membership->invitation_token)->toBeNull();
    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

it("ne modifie jamais le mot de passe d un compte deja existant et verifie", function () {
    $organization = Organization::factory()->create();

    // compte deja existant, deja verifie, avec son propre mot de passe,
    // par exemple deja membre d une autre organisation
    $existingUser = User::factory()->create([
        "password" => \Illuminate\Support\Facades\Hash::make("MotDePasseExistant2026"),
    ]);
    expect($existingUser->hasVerifiedEmail())->toBeTrue();

    $membership = Membership::factory()->pending()->create([
        "organization_id" => $organization->id,
        "user_id" => $existingUser->id,
    ]);

    $response = $this->postJson("/api/v1/memberships/accept-invitation", [
        "token" => $membership->invitation_token,
        "password" => "NouveauMotDePasseQuiNeDoitPasEtreApplique2026",
        "password_confirmation" => "NouveauMotDePasseQuiNeDoitPasEtreApplique2026",
    ]);

    $response->assertOk();
    expect($membership->fresh()->accepted_at)->not->toBeNull();

    // le mot de passe original doit toujours fonctionner
    $loginResponse = $this->postJson("/api/v1/auth/login", [
        "email" => $existingUser->email,
        "password" => "MotDePasseExistant2026",
    ]);
    $loginResponse->assertOk();
});

it("rejette un jeton d invitation inexistant", function () {
    $response = $this->postJson("/api/v1/memberships/accept-invitation", [
        "token" => "jeton-invalide",
        "password" => "NouveauMotDePasse2026",
        "password_confirmation" => "NouveauMotDePasse2026",
    ]);

    $response->assertUnprocessable();
});

it("rejette un jeton d invitation deja utilise", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    $membership = Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "accepted_at" => now(),
        "invitation_token" => null,
    ]);

    $response = $this->postJson("/api/v1/memberships/accept-invitation", [
        "token" => (string) Str::uuid(),
        "password" => "NouveauMotDePasse2026",
        "password_confirmation" => "NouveauMotDePasse2026",
    ]);

    $response->assertUnprocessable();
    expect($membership->fresh()->accepted_at)->not->toBeNull();
});

it("rejette un jeton d invitation expire", function () {
    $organization = Organization::factory()->create();
    $user = User::factory()->unverified()->create();
    $membership = Membership::factory()->pending()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "invitation_expires_at" => now()->subDay(),
    ]);

    $response = $this->postJson("/api/v1/memberships/accept-invitation", [
        "token" => $membership->invitation_token,
        "password" => "NouveauMotDePasse2026",
        "password_confirmation" => "NouveauMotDePasse2026",
    ]);

    $response->assertUnprocessable();
    expect($membership->fresh()->accepted_at)->toBeNull();
});

it("envoie reellement la notification d invitation", function () {
    Illuminate\Support\Facades\Notification::fake();

    $organization = Organization::factory()->create();
    $admin = User::factory()->create();
    Membership::factory()->organizationAdmin()->create([
        "organization_id" => $organization->id,
        "user_id" => $admin->id,
    ]);

    $this->actingAs($admin);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    $this->postJson("/api/v1/memberships/invite", [
        "email" => "nouveau@institut-demo.test",
        "role" => "editor",
    ]);

    Illuminate\Support\Facades\Notification::assertSentTo(
        User::where("email", "nouveau@institut-demo.test")->first(),
        \App\Notifications\MembershipInvitationNotification::class
    );
});
