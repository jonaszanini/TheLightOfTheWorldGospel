<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('printable_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('printable_id')->constrained('printables')->cascadeOnDelete();
            $table->foreignId('media_asset_id')->nullable()->constrained('media_assets')->nullOnDelete();
            $table->unsignedInteger('sort')->default(0);
            $table->string('label')->nullable();
            $table->string('source_name');
            $table->text('source_path')->nullable();
            $table->string('file_kind')->nullable();
            $table->unsignedSmallInteger('pages')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('printable_files');
    }
};
