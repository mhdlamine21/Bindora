<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("media_assets", function (Blueprint $table) {
            $table->id();
            $table->foreignId("organization_id")->constrained()->cascadeOnDelete();
            $table->foreignId("uploader_id")->constrained("users");

            // nom de fichier genere cote serveur (ulid), jamais le nom
            // original du navigateur, exigence securite explicite du document
            $table->string("disk_path");
            $table->string("disk", 20)->default("minio");

            // conserve le nom original uniquement pour affichage, jamais
            // utilise pour construire un chemin de fichier
            $table->string("original_filename");
            $table->string("mime_type");
            $table->unsignedBigInteger("size_bytes");

            // obligatoire des que visibility est public, verifie en validation
            $table->string("alt_text")->nullable();

            $table->enum("visibility", ["private", "public"])->default("private");

            $table->timestamps();
            $table->softDeletes();

            $table->index(["organization_id", "visibility"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("media_assets");
    }
};
