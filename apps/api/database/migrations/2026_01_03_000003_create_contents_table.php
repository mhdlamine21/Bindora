<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("contents", function (Blueprint $table) {
            $table->id();
            $table->foreignId("organization_id")->constrained()->cascadeOnDelete();
            $table->foreignId("author_id")->constrained("users");
            $table->foreignId("category_id")->nullable()->constrained("categories")->nullOnDelete();

            $table->enum("type", ["article", "page", "annonce", "evenement"]);
            $table->string("title");
            $table->string("slug");
            $table->text("excerpt")->nullable();

            // contenu tiptap stocke en json structure, decision actee au
            // grill, converti en html sanitize uniquement au rendu public
            $table->json("content")->nullable();

            $table->enum("status", [
                "draft",
                "in_review",
                "changes_requested",
                "approved",
                "scheduled",
                "published",
                "archived",
            ])->default("draft");

            // chemin de l image de couverture, remplace par une reference
            // vers media_assets en phase 5
            $table->string("cover_image_path")->nullable();

            $table->string("language", 5)->default("fr");
            $table->string("seo_title")->nullable();
            $table->string("seo_description")->nullable();

            $table->timestamp("published_at")->nullable();
            $table->timestamp("scheduled_at")->nullable();

            $table->timestamps();

            // slug unique par organisation, jamais globalement, decision
            // actee au grill
            $table->unique(["organization_id", "slug"]);
            $table->index(["organization_id", "status"]);
            $table->index(["organization_id", "published_at"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("contents");
    }
};
