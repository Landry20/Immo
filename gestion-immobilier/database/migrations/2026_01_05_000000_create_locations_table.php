<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        /**
         * Table gérant les contrats de location.
         * Relie un locataire à un logement pour une période donnée avec un montant de loyer.
         */
        if (!Schema::hasTable('locations')) {
            Schema::create('locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('logement_id')->constrained('logements')->onDelete('cascade');
            $table->foreignId('locataire_id')->constrained('lokataires')->onDelete('cascade');
            $table->date('date_debut');
            $table->date('date_fin')->nullable();
            $table->integer('montant_loyer');
            $table->integer('caution_versee')->nullable();
            $table->enum('statut', ['actif', 'termine', 'resilie'])->default('actif');
            $table->timestamps();
        });
        }
    }

    public function down()
    {
        Schema::dropIfExists('locations');
    }
};
