<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('communes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ville_id')->constrained('villes')->onDelete('cascade');
            $table->string('nom');
            $table->timestamps();
            
            // Unique constraint: A commune name should be unique within a city
            $table->unique(['ville_id', 'nom']); 
        });
    }

    public function down()
    {
        Schema::dropIfExists('communes');
    }
};
