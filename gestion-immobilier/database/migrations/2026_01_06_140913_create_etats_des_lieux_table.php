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
        Schema::create('etats_des_lieux', function (Blueprint $table) {
            $table->id();
            $table->foreignId('location_id')->nullable()->constrained('locations')->onDelete('cascade');
            $table->foreignId('logement_id')->constrained('logements')->onDelete('cascade');
            $table->foreignId('lokataire_id')->constrained('lokataires')->onDelete('cascade');
            $table->enum('type', ['entree', 'sortie']);
            $table->date('date_constat');
            $table->text('commentaire')->nullable();
            $table->json('items')->nullable(); // Liste détaillée des états (ex: Chambre 1: Peinture Propre, etc.)
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('etats_des_lieux');
    }
};
