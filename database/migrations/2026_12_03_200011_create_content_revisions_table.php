<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('content_revisions', function (Blueprint $table) {
            $table->id();
            $table->morphs('subject');
            $table->json('payload');
            $table->enum('source', ['ingest'])->default('ingest');
            $table->enum('status', ['pending', 'applied', 'discarded'])->default('pending');
            $table->foreignId('ingest_log_id')->nullable()->constrained('ingest_logs')->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('content_revisions');
    }
};
