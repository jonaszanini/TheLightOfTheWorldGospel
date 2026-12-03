<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('episodes', function (Blueprint $table) {
            $table->timestamp('published_for_members_at')->nullable()->after('published_at');
            $table->timestamp('published_public_at')->nullable()->after('published_for_members_at');
        });

        DB::table('episodes')
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->update([
                'published_public_at' => DB::raw('published_at'),
            ]);
    }

    public function down(): void
    {
        Schema::table('episodes', function (Blueprint $table) {
            $table->dropColumn(['published_for_members_at', 'published_public_at']);
        });
    }
};
