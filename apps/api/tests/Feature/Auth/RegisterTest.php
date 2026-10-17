<?php

use App\Models\User;
use Illuminate\Support\Facades\Event;

it("cree un compte avec des identifiants valides", function () {
    $response = $this->postJson("/api/v1/auth/register", [
        "name" => "Fatou Diop",
        "email" => "fatou@institut-demo.test",
        "password" => "MotDePasse2026",
        "password_confirmation" => "MotDePasse2026",
    ]);

    $response->assertCreated();
    $this->assertDatabaseHas("users", ["email" => "fatou@institut-demo.test"]);
});

it("rejette une inscription avec un e-mail deja utilise", function () {
    User::factory()->create(["email" => "existe@institut-demo.test"]);

    $response = $this->postJson("/api/v1/auth/register", [
        "name" => "Doublon",
        "email" => "existe@institut-demo.test",
        "password" => "MotDePasse2026",
        "password_confirmation" => "MotDePasse2026",
    ]);

    $response->assertUnprocessable();
    $response->assertJsonValidationErrors("email");
});

it("rejette un mot de passe trop faible", function () {
    $response = $this->postJson("/api/v1/auth/register", [
        "name" => "Fatou Diop",
        "email" => "fatou2@institut-demo.test",
        "password" => "123",
        "password_confirmation" => "123",
    ]);

    $response->assertUnprocessable();
});

it("ne cree aucun compte si le honeypot anti-spam est rempli", function () {
    $response = $this->postJson("/api/v1/auth/register", [
        "name" => "Robot",
        "email" => "robot@example.test",
        "password" => "MotDePasse2026",
        "password_confirmation" => "MotDePasse2026",
        "website" => "http://spam.example",
    ]);

    // reponse de succes factice, ne revele jamais la detection au robot
    $response->assertCreated();
    $this->assertDatabaseMissing("users", ["email" => "robot@example.test"]);
});

it("declenche l evenement registered pour l envoi de l e-mail de verification", function () {
    Event::fake();

    $this->postJson("/api/v1/auth/register", [
        "name" => "Fatou Diop",
        "email" => "fatou3@institut-demo.test",
        "password" => "MotDePasse2026",
        "password_confirmation" => "MotDePasse2026",
    ]);

    Event::assertDispatched(\Illuminate\Auth\Events\Registered::class);
});
