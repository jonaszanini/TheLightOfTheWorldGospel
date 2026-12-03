<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ingest_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('token_id')->nullable()->constrained('personal_access_tokens')->nullOnDelete();
            $table->string('ability')->nullable();
            $table->string('endpoint');
            $table->string('idempotency_key');
            $table->string('payload_hash', 64);
            $table->enum('status', ['accepted', 'rejected', 'duplicate']);
            $table->nullableMorphs('subject');
            $table->json('payload_summary');
            $table->json('response')->nullable();
            $table->string('ip', 45)->nullable();
            $table->timestamps();

            $table->unique(['token_id', 'idempotency_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ingest_logs');
    }
};
