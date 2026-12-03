<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('adult_confirmed_at')->nullable()->after('password');
            $table->string('country', 2)->nullable()->after('adult_confirmed_at');
            $table->string('locale', 8)->default('en')->after('country');
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn(['adult_confirmed_at', 'country', 'locale']);
        });
    }
};
