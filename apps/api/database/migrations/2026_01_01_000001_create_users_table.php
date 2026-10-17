<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("users", function (Blueprint $table) {
            $table->id();
            $table->string("name");
            $table->string("email")->unique();
            $table->timestamp("email_verified_at")->nullable();
            $table->string("password");

            // colonnes d anonymisation, decision actee au grill
            // un compte anonymise garde son id (historique editorial preserve)
            // mais perd ses donnees personnelles reelles
            $table->timestamp("anonymized_at")->nullable();
            $table->boolean("is_active")->default(true);

            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create("password_reset_tokens", function (Blueprint $table) {
            $table->string("email")->primary();
            $table->string("token");
            $table->timestamp("created_at")->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("password_reset_tokens");
        Schema::dropIfExists("users");
    }
};
