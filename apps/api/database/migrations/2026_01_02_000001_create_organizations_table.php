<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("organizations", function (Blueprint $table) {
            $table->id();
            $table->string("name");

            // slug unique globalement car utilise pour le sous domaine public
            // organisation-a.bindora.app, deux organisations ne peuvent pas
            // partager le meme sous domaine
            $table->string("slug")->unique();

            $table->string("sector")->nullable();
            $table->string("logo_path")->nullable();
            $table->string("primary_color", 7)->nullable();

            // fuseau horaire de l organisation, utilise pour interpreter
            // scheduled_at et published_at des contenus, decision actee au grill
            $table->string("timezone")->default("UTC");

            // periode de grace avant purge definitive, decision actee au grill
            $table->timestamp("suspended_at")->nullable();
            $table->timestamp("deletion_scheduled_for")->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("organizations");
    }
};
