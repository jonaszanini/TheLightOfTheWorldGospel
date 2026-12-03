<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('audio_tracks', function (Blueprint $table) {
            $table->enum('category', ['bedtime', 'morning'])->default('bedtime')->after('sort');
            $table->foreignId('background_desktop_asset_id')
                ->nullable()
                ->after('asset_id')
                ->constrained('media_assets')
                ->nullOnDelete();
            $table->foreignId('background_mobile_asset_id')
                ->nullable()
                ->after('background_desktop_asset_id')
                ->constrained('media_assets')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('audio_tracks', function (Blueprint $table) {
            $table->dropConstrainedForeignId('background_mobile_asset_id');
            $table->dropConstrainedForeignId('background_desktop_asset_id');
            $table->dropColumn('category');
        });
    }
};
