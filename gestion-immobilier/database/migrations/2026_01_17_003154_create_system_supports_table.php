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
        Schema::create('system_supports', function (Blueprint $table) {
            $table->id();
            $table->string('email')->nullable();
            $table->string('contact')->nullable();
            $table->text('message');
            $table->enum('type', ['bug', 'connexion', 'autre'])->default('bug');
            $table->enum('statut', ['nouveau', 'en_cours', 'resolu'])->default('nouveau');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('system_supports');
    }
};
