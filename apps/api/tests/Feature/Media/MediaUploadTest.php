<?php

use App\Models\MediaAsset;
use App\Models\Membership;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function actingAsUploader(): Organization
{
    Storage::fake("minio");
    Storage::fake("minio_public");

    $organization = Organization::factory()->create();
    $user = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organization->id,
        "user_id" => $user->id,
        "role" => "editor",
    ]);

    test()->actingAs($user);
    test()->postJson("/api/v1/organizations/switch", ["organization_id" => $organization->id]);

    return $organization;
}

it("accepte un fichier jpeg valide", function () {
    actingAsUploader();

    $file = UploadedFile::fake()->image("photo.jpg", 100, 100);

    $response = $this->postJson("/api/v1/media", [
        "file" => $file,
        "alt_text" => "une photo de demonstration",
    ]);

    $response->assertCreated();
    $this->assertDatabaseHas("media_assets", ["original_filename" => "photo.jpg"]);
});

it("rejette un fichier dont l extension ne correspond pas au vrai contenu", function () {
    actingAsUploader();

    // fichier avec extension jpg mais contenu reel non conforme a une image
    // simule un fichier malveillant renomme, cas explicitement exige
    // par le document (interdire un .php renomme en .jpg)
    $file = UploadedFile::fake()->create("malware.jpg", 10, "application/x-php");

    $response = $this->postJson("/api/v1/media", [
        "file" => $file,
        "alt_text" => "fichier suspect",
    ]);

    $response->assertUnprocessable();
    $this->assertDatabaseMissing("media_assets", ["original_filename" => "malware.jpg"]);
});

it("rejette une extension non autorisee des le form request", function () {
    actingAsUploader();

    $file = UploadedFile::fake()->create("script.exe", 10);

    $response = $this->postJson("/api/v1/media", ["file" => $file]);

    $response->assertUnprocessable();
    $response->assertJsonValidationErrors("file");
});

it("rejette un fichier trop volumineux", function () {
    actingAsUploader();

    $file = UploadedFile::fake()->create("gros-fichier.pdf", 25000, "application/pdf");

    $response = $this->postJson("/api/v1/media", ["file" => $file]);

    $response->assertUnprocessable();
});

it("exige un texte alternatif pour un media public", function () {
    actingAsUploader();

    $file = UploadedFile::fake()->image("photo.jpg");

    $response = $this->postJson("/api/v1/media", [
        "file" => $file,
        "visibility" => "public",
    ]);

    $response->assertUnprocessable();
    $response->assertJsonValidationErrors("alt_text");
});

it("genere un nom de fichier aleatoire, jamais le nom original sur le disque", function () {
    actingAsUploader();

    $file = UploadedFile::fake()->image("mon-nom-de-fichier-original.jpg");

    $this->postJson("/api/v1/media", [
        "file" => $file,
        "alt_text" => "photo",
    ]);

    $media = MediaAsset::first();

    expect($media->disk_path)->not->toContain("mon-nom-de-fichier-original");
});

it("empeche un membre d une autre organisation de supprimer un media", function () {
    $organizationA = actingAsUploader();
    $mediaA = MediaAsset::factory()->create(["organization_id" => $organizationA->id]);

    $organizationB = Organization::factory()->create();
    $userB = User::factory()->create();
    Membership::factory()->create([
        "organization_id" => $organizationB->id,
        "user_id" => $userB->id,
        "role" => "organization_admin",
    ]);

    $this->actingAs($userB);
    $this->postJson("/api/v1/organizations/switch", ["organization_id" => $organizationB->id]);

    $response = $this->deleteJson("/api/v1/media/{$mediaA->id}");

    $response->assertNotFound();
});
