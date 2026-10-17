<?php

use App\Models\Content;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;

function actingAsMember(string $role): array
{
    $organization = Organization::factory()->create();
    $user = User::factory()->create();

    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => $role,
    ]);

    test()->actingAs($user);
    test()->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    return [$organization, $user];
}

it("empeche un author de modifier le brouillon d un autre auteur", function () {
    [$organization, $author] = actingAsMember("author");

    $otherAuthor = User::factory()->create();
    $content = Content::factory()->create([
        "organization_id" => $organization->id,
        "author_id" => $otherAuthor->id,
        "status" => "draft",
    ]);

    $response = $this->patchJson("/api/v1/contents/{$content->id}", ["title" => "titre modifie"]);

    $response->assertForbidden();
});

it("permet a un author de modifier son propre brouillon", function () {
    [$organization, $author] = actingAsMember("author");

    $content = Content::factory()->create([
        "organization_id" => $organization->id,
        "author_id" => $author->id,
        "status" => "draft",
    ]);

    $response = $this->patchJson("/api/v1/contents/{$content->id}", ["title" => "titre modifie"]);

    $response->assertOk();
});

it("empeche un author de modifier son propre contenu une fois en relecture", function () {
    [$organization, $author] = actingAsMember("author");

    $content = Content::factory()->create([
        "organization_id" => $organization->id,
        "author_id" => $author->id,
        "status" => "in_review",
    ]);

    $response = $this->patchJson("/api/v1/contents/{$content->id}", ["title" => "titre modifie"]);

    $response->assertForbidden();
});

it("permet a un editor de modifier n importe quel contenu de son organisation", function () {
    [$organization, $editor] = actingAsMember("editor");

    $author = User::factory()->create();
    $content = Content::factory()->create([
        "organization_id" => $organization->id,
        "author_id" => $author->id,
        "status" => "in_review",
    ]);

    $response = $this->patchJson("/api/v1/contents/{$content->id}", ["title" => "titre modifie"]);

    $response->assertOk();
});

it("rejette la creation d un contenu avec un slug deja utilise dans la meme organisation", function () {
    [$organization, $editor] = actingAsMember("editor");

    Content::factory()->create(["organization_id" => $organization->id, "slug" => "meme-adresse"]);

    $response = $this->postJson("/api/v1/contents", [
        "type" => "article",
        "title" => "Un autre titre",
        "slug" => "meme-adresse",
    ]);

    $response->assertUnprocessable();
});

it("autorise le meme slug dans deux organisations differentes", function () {
    $organizationB = Organization::factory()->create();
    Content::factory()->create(["organization_id" => $organizationB->id, "slug" => "meme-adresse"]);

    [$organizationA, $editor] = actingAsMember("editor");

    $response = $this->postJson("/api/v1/contents", [
        "type" => "article",
        "title" => "Un titre",
        "slug" => "meme-adresse",
    ]);

    $response->assertCreated();
});
