<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("workflow_actions", function (Blueprint $table) {
            $table->id();
            $table->foreignId("content_id")->constrained()->cascadeOnDelete();
            $table->foreignId("user_id")->constrained();

            $table->string("from_status")->nullable();
            $table->string("to_status");

            // commentaires globaux uniquement au mvp, pas d ancrage inline
            // dans le texte, decision actee au grill
            $table->text("comment")->nullable();

            $table->timestamp("created_at")->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("workflow_actions");
    }
};
