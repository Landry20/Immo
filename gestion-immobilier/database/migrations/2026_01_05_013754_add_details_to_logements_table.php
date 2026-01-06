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
        Schema::table('logements', function (Blueprint $table) {
            $table->integer('nombre_pieces')->default(1)->after('superficie'); // Default 1 piece
            $table->integer('nombre_douches')->nullable()->after('nombre_pieces');
            $table->integer('nombre_cuisines')->nullable()->after('nombre_douches');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('logements', function (Blueprint $table) {
            $table->dropColumn(['nombre_pieces', 'nombre_douches', 'nombre_cuisines']);
        });
    }
};
