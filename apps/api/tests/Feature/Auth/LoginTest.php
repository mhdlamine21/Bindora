<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

it("connecte un utilisateur avec des identifiants valides", function () {
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);

    $response = $this->postJson("/api/v1/auth/login", [
        "email" => $user->email,
        "password" => "MotDePasse2026",
    ]);

    $response->assertOk();
    $this->assertAuthenticatedAs($user);
});

it("rejette une connexion avec un mauvais mot de passe", function () {
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);

    $response = $this->postJson("/api/v1/auth/login", [
        "email" => $user->email,
        "password" => "mauvais-mot-de-passe",
    ]);

    $response->assertUnprocessable();
    $this->assertGuest();
});

it("rejette la connexion d un compte anonymise", function () {
    $user = User::factory()->create(["password" => Hash::make("MotDePasse2026")]);
    $user->anonymize();

    $response = $this->postJson("/api/v1/auth/login", [
        "email" => $user->email,
        "password" => "MotDePasse2026",
    ]);

    $response->assertUnprocessable();
});

it("deconnecte un utilisateur authentifie", function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->postJson("/api/v1/auth/logout");

    $response->assertOk();
    $this->assertGuest();
});

it("empeche l acces a une route protegee sans authentification", function () {
    $response = $this->getJson("/api/v1/me");

    $response->assertUnauthorized();
});
