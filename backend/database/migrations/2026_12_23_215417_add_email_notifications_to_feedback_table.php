<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('feedback', function (Blueprint $table) {
            $table->char('email_setup_hash', 64)->nullable()->unique();
            $table->char('email_verification_hash', 64)->nullable()->unique();
            $table->dateTime('email_verify_until')->nullable();
            $table->text('email_address')->nullable();
            $table->dateTime('email_verified_at')->nullable();
            $table->dateTime('reply_emailed_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('feedback', function (Blueprint $table) {
            $table->dropUnique(['email_setup_hash']);
            $table->dropUnique(['email_verification_hash']);
            $table->dropColumn(['email_setup_hash', 'email_verification_hash', 'email_verify_until',
                'email_address', 'email_verified_at', 'reply_emailed_at']);
        });
    }
};