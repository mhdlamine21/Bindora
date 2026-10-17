<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("categories", function (Blueprint $table) {
            $table->id();
            $table->foreignId("organization_id")->constrained()->cascadeOnDelete();
            $table->string("name");
            $table->string("slug");

            // categories plates au mvp, colonne prevue des maintenant pour
            // eviter une migration couteuse quand la hierarchie arrive en v2
            // non exploitee avant v2, decision actee au grill
            $table->foreignId("parent_id")->nullable()->constrained("categories")->nullOnDelete();

            $table->timestamps();

            $table->unique(["organization_id", "slug"]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("categories");
    }
};
