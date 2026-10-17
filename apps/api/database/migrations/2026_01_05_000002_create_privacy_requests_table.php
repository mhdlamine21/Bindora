<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("privacy_requests", function (Blueprint $table) {
            $table->id();
            $table->foreignId("organization_id")->constrained()->cascadeOnDelete();
            $table->foreignId("user_id")->nullable()->constrained()->nullOnDelete();

            // email saisi librement, permet une demande meme sans compte
            $table->string("requester_email");

            $table->enum("type", ["access", "rectification", "deletion", "objection"]);
            $table->text("message")->nullable();

            $table->enum("status", [
                "received",
                "identity_check",
                "in_progress",
                "completed",
                "rejected",
            ])->default("received");

            $table->foreignId("handled_by")->nullable()->constrained("users")->nullOnDelete();
            $table->timestamp("handled_at")->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("privacy_requests");
    }
};
