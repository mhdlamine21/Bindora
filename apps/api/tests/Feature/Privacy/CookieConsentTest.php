<?php

use App\Models\Organization;
use Illuminate\Support\Str;

it("enregistre un choix de cookies sans collecter de donnee personnelle", function () {
    Organization::factory()->create(["slug" => "institut-demo-thies"]);
    $token = (string) Str::uuid();

    $response = $this->postJson("/api/v1/public/cookie-consents", [
        "consent_token" => $token,
        "preferences" => true,
        "analytics" => false,
    ], ["Host" => "institut-demo-thies.bindora.test"]);

    $response->assertCreated();
    $this->assertDatabaseHas("cookie_consents", [
        "consent_token" => $token,
        "preferences" => true,
        "marketing" => false,
    ]);
});

it("ignore toujours le marketing meme si demande, desactive au mvp", function () {
    Organization::factory()->create(["slug" => "institut-demo-thies"]);
    $token = (string) Str::uuid();

    $this->postJson("/api/v1/public/cookie-consents", [
        "consent_token" => $token,
        "preferences" => true,
        "analytics" => true,
        "marketing" => true,
    ], ["Host" => "institut-demo-thies.bindora.test"]);

    $this->assertDatabaseHas("cookie_consents", ["consent_token" => $token, "marketing" => false]);
});

it("signale qu un renouvellement est necessaire si la version de la politique a change", function () {
    Organization::factory()->create(["slug" => "institut-demo-thies"]);
    $token = (string) Str::uuid();

    \App\Models\CookieConsent::create([
        "consent_token" => $token,
        "necessary" => true,
        "preferences" => false,
        "analytics" => false,
        "marketing" => false,
        "policy_version" => "2020-01-01",
    ]);

    $response = $this->getJson(
        "/api/v1/public/cookie-consents/{$token}",
        ["Host" => "institut-demo-thies.bindora.test"]
    );

    $response->assertOk();
    expect($response->json("data.needs_renewal"))->toBeTrue();
});
