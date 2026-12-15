<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('profiles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('intro');
            $table->text('history')->nullable();
            $table->string('established')->nullable();
            $table->string('address')->nullable();
            $table->string('drive_folder')->nullable();
        });

        Schema::create('celebrations', function (Blueprint $table) {
            $table->string('slug')->primary();
            $table->string('title');
            $table->date('date')->index();
            $table->string('time')->nullable();
            $table->string('image', 2048);
            $table->string('observance');
            $table->text('meaning');
            $table->json('preparations');
            $table->text('activities');
            $table->boolean('sample');
        });

        Schema::create('albums', function (Blueprint $table) {
            $table->string('slug')->primary();
            $table->string('title');
            $table->date('date')->index();
            $table->string('image', 2048);
            $table->text('description');
            $table->string('drive_folder')->nullable();
            $table->boolean('sample');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('albums');
        Schema::dropIfExists('celebrations');
        Schema::dropIfExists('profiles');
    }
};
