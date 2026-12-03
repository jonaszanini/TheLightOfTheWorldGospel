<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('episodes', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('number')->nullable()->unique();
            $table->string('slug')->unique();
            $table->string('title');
            $table->foreignId('series_id')->nullable()->constrained('series')->nullOnDelete();
            $table->foreignId('story_id')->nullable()->constrained('stories')->nullOnDelete();
            $table->string('bible_reference')->nullable();
            $table->text('verse_text')->nullable();
            $table->text('summary')->nullable();
            $table->longText('story_text')->nullable();
            $table->json('parent_questions')->nullable();
            $table->text('prayer')->nullable();
            $table->string('youtube_id')->nullable()->index();
            $table->string('bunny_video_id')->nullable();
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->string('thumbnail_path')->nullable();
            $table->enum('video_type', ['episode', 'short'])->default('episode');
            $table->string('age_range')->default('Ages 3 to 8');
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->enum('source', ['ingest', 'admin'])->default('admin');
            $table->enum('status', ['draft', 'published'])->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('episodes');
    }
};
