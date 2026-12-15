<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feedback', function (Blueprint $table) {
            $table->id();
            $table->string('topic', 12);
            $table->string('event_slug', 100)->nullable();
            $table->string('event_title')->nullable();
            $table->string('name', 80)->nullable();
            $table->text('message');
            $table->timestamp('created_at')->useCurrent();
            $table->index(['topic', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feedback');
    }
};
