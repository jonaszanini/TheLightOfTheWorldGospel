<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('printables', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->text('summary')->nullable();
            $table->text('description')->nullable();
            $table->string('age_range')->nullable();
            $table->text('verse_text')->nullable();
            $table->string('verse_reference')->nullable();
            $table->string('verse_version')->nullable();
            $table->text('verse_notice')->nullable();
            $table->string('printable_type')->nullable();
            $table->text('access_note')->nullable();
            $table->string('youtube_url')->nullable();
            $table->string('passage')->nullable();
            $table->foreignId('episode_id')->nullable()->constrained('episodes')->nullOnDelete();
            $table->foreignId('preview_asset_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->enum('access', ['free', 'member', 'paid']);
            $table->unsignedInteger('price_cad_cents')->nullable();
            $table->unsignedInteger('price_usd_cents')->nullable();
            $table->string('etsy_url')->nullable();
            $table->enum('status', ['draft', 'published'])->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('printables');
    }
};
