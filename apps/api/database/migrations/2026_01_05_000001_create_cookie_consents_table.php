<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("cookie_consents", function (Blueprint $table) {
            $table->id();

            // pas de cle organization_id obligatoire : le consentement est
            // attache au visiteur du site public, pas a une ressource metier
            $table->foreignId("organization_id")->nullable()->constrained()->nullOnDelete();

            // identifiant anonyme stocke cote navigateur, aucune donnee
            // personnelle associee, juste assez pour retrouver un choix
            $table->string("consent_token")->unique();

            $table->boolean("necessary")->default(true);
            $table->boolean("preferences")->default(false);
            $table->boolean("analytics")->default(false);
            $table->boolean("marketing")->default(false);

            // versionnee pour pouvoir redemander le choix si la politique
            // change substantiellement, exigence explicite du document
            $table->string("policy_version");

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("cookie_consents");
    }
};
