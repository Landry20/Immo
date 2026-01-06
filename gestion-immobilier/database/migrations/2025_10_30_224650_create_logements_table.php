<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        /**
         * Table stockant tous les biens immobiliers.
         * Chaque logement est rattaché à un propriétaire et possède un titre, une localisation,
         * un prix et un statut (libre, occupé, etc.).
         */
        Schema::create('logements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proprietaire_id')->constrained('proprietaires')->onDelete('cascade');
            $table->string('titre');
            $table->string('ville');
            $table->string('commune')->nullable();
            $table->string('adresse');
            $table->string('type_maison');
            $table->enum('categorie', ['vente', 'location']);
            $table->decimal('prix', 12, 2);
            $table->string('superficie')->nullable();
            $table->string('image')->nullable();
            $table->string('video')->nullable();
            $table->string('statut')->default('libre');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('logements');
    }
};
