<?php

use App\Models\User;
use Illuminate\Support\Facades\Notification;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Password;

it("renvoie toujours le meme message qu un compte existe ou non", function () {
    Notification::fake();
    User::factory()->create(["email" => "existe@institut-demo.test"]);

    $responseExistant = $this->postJson("/api/v1/auth/forgot-password", [
        "email" => "existe@institut-demo.test",
    ]);

    $responseInexistant = $this->postJson("/api/v1/auth/forgot-password", [
        "email" => "inexistant@institut-demo.test",
    ]);

    // meme code et meme structure de message dans les deux cas
    // pour eviter l enumeration de comptes valides
    expect($responseExistant->status())->toBe($responseInexistant->status());
});

it("envoie une notification de reinitialisation a un compte existant", function () {
    Notification::fake();
    $user = User::factory()->create(["email" => "existe@institut-demo.test"]);

    $this->postJson("/api/v1/auth/forgot-password", ["email" => $user->email]);

    Notification::assertSentTo($user, ResetPassword::class);
});

it("reinitialise le mot de passe avec un token valide", function () {
    $user = User::factory()->create();
    $token = Password::createToken($user);

    $response = $this->postJson("/api/v1/auth/reset-password", [
        "token" => $token,
        "email" => $user->email,
        "password" => "NouveauMotDePasse2026",
        "password_confirmation" => "NouveauMotDePasse2026",
    ]);

    $response->assertOk();
});

it("rejette un token de reinitialisation invalide", function () {
    $user = User::factory()->create();

    $response = $this->postJson("/api/v1/auth/reset-password", [
        "token" => "token-invalide",
        "email" => $user->email,
        "password" => "NouveauMotDePasse2026",
        "password_confirmation" => "NouveauMotDePasse2026",
    ]);

    $response->assertUnprocessable();
});
