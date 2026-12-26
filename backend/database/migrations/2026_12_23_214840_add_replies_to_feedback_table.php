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
            $table->char('receipt_hash', 64)->nullable()->unique;
            $table->text('reply')->nullable();
            $table->dateTime('replied_at')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('feedback', function (Blueprint $table) {
            $table->dropUnique(['receipt_hash']);
            $table->dropColumn(['receipt_hash', 'reply', 'replied_at']);
        });
    }
};