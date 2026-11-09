<?php

use App\Models\Content;
use App\Models\Organization;

function publicRequest(string $path, string $slug)
{
    return test()->getJson($path, ["Host" => "{$slug}.bindora.test"]);
}

it("affiche un contenu publie sur le site public", function () {
    $organization = Organization::factory()->create(["slug" => "institut-demo-thies"]);
    Content::factory()->create([
        "organization_id" => $organization->id,
        "status" => "published",
        "published_at" => now()->subDay(),
        "slug" => "rentree-scolaire-2026",
    ]);

    $response = publicRequest("/api/v1/public/contents/rentree-scolaire-2026", "institut-demo-thies");

    $response->assertOk();
    $response->assertJsonPath("data.slug", "rentree-scolaire-2026");
});

it("ne montre jamais un brouillon sur le site public", function () {
    $organization = Organization::factory()->create(["slug" => "institut-demo-thies"]);
    Content::factory()->create([
        "organization_id" => $organization->id,
        "status" => "draft",
        "slug" => "brouillon-secret",
    ]);

    $response = publicRequest("/api/v1/public/contents/brouillon-secret", "institut-demo-thies");

    $response->assertNotFound();
});

it("ne montre jamais un contenu en relecture ou approuve non publie", function () {
    $organization = Organization::factory()->create(["slug" => "institut-demo-thies"]);
    Content::factory()->create([
        "organization_id" => $organization->id,
        "status" => "approved",
        "slug" => "en-attente-publication",
    ]);

    $response = publicRequest("/api/v1/public/contents/en-attente-publication", "institut-demo-thies");

    $response->assertNotFound();
});

it("ne montre jamais un contenu programme avant sa date de publication", function () {
    $organization = Organization::factory()->create(["slug" => "institut-demo-thies"]);
    Content::factory()->create([
        "organization_id" => $organization->id,
        "status" => "published",
        "published_at" => now()->addDay(),
        "slug" => "publication-future",
    ]);

    $response = publicRequest("/api/v1/public/contents/publication-future", "institut-demo-thies");

    $response->assertNotFound();
});

it("isole le contenu publie entre deux sous domaines differents", function () {
    $organizationA = Organization::factory()->create(["slug" => "institut-demo-thies"]);
    $organizationB = Organization::factory()->create(["slug" => "association-jappo"]);

    Content::factory()->create([
        "organization_id" => $organizationA->id,
        "status" => "published",
        "published_at" => now()->subDay(),
        "slug" => "annonce-institut",
    ]);

    // meme en connaissant le slug exact, un visiteur sur le sous domaine
    // de l organisation b ne doit jamais voir le contenu de l organisation a
    $response = publicRequest("/api/v1/public/contents/annonce-institut", "association-jappo");

    $response->assertNotFound();
});

it("permet la resolution headless via l en-tete X-Organization-Slug sans sous-domaine et masque l email de l auteur", function () {
    $organization = Organization::factory()->create([
        "name" => "CodeZoneSN Blog",
        "slug" => "codezonesn",
    ]);

    Content::factory()->create([
        "organization_id" => $organization->id,
        "status" => "published",
        "published_at" => now()->subHour(),
        "slug" => "architecture-headless-laravel-nextjs",
    ]);

    $response = $this->getJson("/api/v1/public/contents/architecture-headless-laravel-nextjs", [
        "X-Organization-Slug" => "codezonesn",
    ]);

    $response->assertOk();
    $response->assertJsonPath("data.slug", "architecture-headless-laravel-nextjs");
    expect($response->json("data.author.email"))->toBeNull();

    $orgResponse = $this->getJson("/api/v1/public/organization", [
        "X-Organization-Slug" => "codezonesn",
    ]);
    $orgResponse->assertOk();
    $orgResponse->assertJsonPath("data.name", "CodeZoneSN Blog");
});
