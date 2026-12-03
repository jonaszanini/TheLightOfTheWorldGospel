<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('newsletter_subscribers', function (Blueprint $table) {
            $table->timestamp('marketing_consent_at')->nullable()->after('consented_at');
            $table->text('marketing_consent_text')->nullable()->after('marketing_consent_at');
        });
    }

    public function down(): void
    {
        Schema::table('newsletter_subscribers', function (Blueprint $table) {
            $table->dropColumn(['marketing_consent_at', 'marketing_consent_text']);
        });
    }
};
