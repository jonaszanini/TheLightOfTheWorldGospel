<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            if (! Schema::hasColumn('users', 'google_sub')) {
                $table->string('google_sub', 255)->nullable()->unique()->after('email');
            }

            if (! Schema::hasColumn('users', 'auth_provider')) {
                $table->string('auth_provider', 32)->default('local')->index()->after('google_sub');
            }

            if (! Schema::hasColumn('users', 'google_linked_at')) {
                $table->timestamp('google_linked_at')->nullable()->after('auth_provider');
            }

            if (! Schema::hasColumn('users', 'created_via')) {
                $table->string('created_via', 32)->nullable()->after('google_linked_at');
            }

            if (! Schema::hasColumn('users', 'last_login_at')) {
                $table->timestamp('last_login_at')->nullable()->after('created_via');
            }

            $table->string('password')->nullable()->change();
        });
    }

    public function down(): void
    {
        $nullPasswordIds = DB::table('users')
            ->whereNull('password')
            ->pluck('id');

        foreach ($nullPasswordIds as $id) {
            DB::table('users')
                ->where('id', $id)
                ->update(['password' => Hash::make(Str::random(40))]);
        }

        Schema::table('users', function (Blueprint $table): void {
            if (Schema::hasColumn('users', 'google_sub')) {
                $table->dropUnique(['google_sub']);
            }

            if (Schema::hasColumn('users', 'auth_provider')) {
                $table->dropIndex(['auth_provider']);
            }

            $columnsToDrop = array_values(array_filter([
                Schema::hasColumn('users', 'google_sub') ? 'google_sub' : null,
                Schema::hasColumn('users', 'auth_provider') ? 'auth_provider' : null,
                Schema::hasColumn('users', 'google_linked_at') ? 'google_linked_at' : null,
                Schema::hasColumn('users', 'created_via') ? 'created_via' : null,
                Schema::hasColumn('users', 'last_login_at') ? 'last_login_at' : null,
            ]));

            if ($columnsToDrop !== []) {
                $table->dropColumn($columnsToDrop);
            }

            $table->string('password')->nullable(false)->change();
        });
    }
};
