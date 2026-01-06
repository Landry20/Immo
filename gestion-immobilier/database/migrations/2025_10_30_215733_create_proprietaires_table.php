<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('proprietaires', function (Blueprint $table) {
            $table->id();
            $table->string('nom_complet');
            $table->string('contact')->unique();
            $table->string('ville')->nullable();
            $table->string('commune')->nullable();
            $table->string('numero_piece_identite')->unique();
            $table->boolean('statut')->default(true); // true = actif, false = désactivé
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('proprietaires');
    }
};
