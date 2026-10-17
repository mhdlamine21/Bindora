<?php

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;

it("verifie une adresse e-mail via un lien signe valide", function () {
    $user = User::factory()->unverified()->create();

    $url = URL::temporarySignedRoute(
        "verification.verify",
        now()->addMinutes(60),
        ["id" => $user->id, "hash" => sha1($user->email)]
    );

    $response = $this->actingAs($user)->getJson($url);

    $response->assertOk();
    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

it("rejette un lien de verification dont la signature est invalide", function () {
    $user = User::factory()->unverified()->create();

    $response = $this->actingAs($user)->getJson(
        "/api/v1/auth/verify-email/{$user->id}/" . sha1($user->email) . "?expires=1&signature=invalide"
    );

    $response->assertForbidden();
    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

it("renvoie un e-mail de verification sur demande", function () {
    Notification::fake();
    $user = User::factory()->unverified()->create();

    $response = $this->actingAs($user)->postJson("/api/v1/auth/email/resend");

    $response->assertOk();
    Notification::assertSentTo($user, VerifyEmail::class);
});
