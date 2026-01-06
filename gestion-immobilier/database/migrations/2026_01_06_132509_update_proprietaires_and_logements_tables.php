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
        Schema::table('proprietaires', function (Blueprint $table) {
            $table->string('type_piece')->nullable()->after('commune'); // CNI, Passeport, Permis
            $table->string('photo_piece_recto')->nullable()->after('type_piece');
            $table->string('photo_piece_verso')->nullable()->after('photo_piece_recto');
        });

        Schema::table('logements', function (Blueprint $table) {
            $table->string('adresse')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('proprietaires', function (Blueprint $table) {
            $table->dropColumn(['type_piece', 'photo_piece_recto', 'photo_piece_verso']);
        });

        Schema::table('logements', function (Blueprint $table) {
            $table->string('adresse')->nullable(false)->change();
        });
    }
};
