<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("memberships", function (Blueprint $table) {
            $table->id();

            $table->foreignId("organization_id")->constrained()->cascadeOnDelete();
            $table->foreignId("user_id")->constrained()->cascadeOnDelete();

            // enum applicatif plutot qu une table roles/permissions separee
            // choix delibere pour rester simple et explicable, les permissions
            // fines sont gerees par les laravel policies, pas par une table
            $table->enum("role", [
                "organization_admin",
                "editor",
                "reviewer",
                "author",
                "translator",
                "analyst",
            ]);

            // invitation par e-mail, un membre invite n a pas encore accepte
            $table->string("invitation_token")->nullable()->unique();
            $table->timestamp("invited_at")->nullable();
            $table->timestamp("invitation_expires_at")->nullable();
            $table->timestamp("accepted_at")->nullable();

            $table->timestamps();

            // un utilisateur ne peut avoir qu une seule appartenance par organisation
            $table->unique(["organization_id", "user_id"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("memberships");
    }
};
