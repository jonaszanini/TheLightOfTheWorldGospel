<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('plan', 32)->default('free')->index()->after('is_admin');
            $table->string('status', 32)->default('active')->index()->after('plan');
        });

        DB::table('users')
            ->where('is_admin', true)
            ->update(['plan' => 'admin']);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropIndex(['plan']);
            $table->dropIndex(['status']);
            $table->dropColumn(['plan', 'status']);
        });
    }
};
