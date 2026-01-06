<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        /**
         * Table des prestations de services.
         * Enregistre les interventions (maintenance, travaux) effectuées sur un logement.
         */
        Schema::create('prestations', function (Blueprint $table) {
            $table->id();

            // Relations
            $table->foreignId('proprietaire_id')->constrained('proprietaires')->onDelete('cascade');
            $table->foreignId('logement_id')->constrained('logements')->onDelete('cascade');
            $table->foreignId('lokataire_id')->constrained('lokataires')->onDelete('cascade');

            // Informations sur la prestation
            $table->decimal('montant', 12, 2);
            $table->date('date_entree');
            $table->enum('statut', ['actif', 'en_attente'])->default('en_attente');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prestations');
    }
};
