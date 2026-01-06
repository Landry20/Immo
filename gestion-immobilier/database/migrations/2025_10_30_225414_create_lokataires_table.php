<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lokataires', function (Blueprint $table) {
            $table->id();
            $table->string('nom_complet');
            $table->string('numero');
            $table->string('email')->nullable();
            $table->string('carte_identite');
            $table->string('numero_piece');
            $table->string('photo')->nullable();
            $table->string('profession')->nullable();
            $table->string('statut')->default('prêt');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lokataires');
    }
};
