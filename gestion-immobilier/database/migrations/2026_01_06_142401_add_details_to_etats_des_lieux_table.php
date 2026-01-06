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
        Schema::table('etats_des_lieux', function (Blueprint $table) {
            $table->decimal('montant_total_reparation', 15, 2)->default(0)->after('commentaire');
            $table->boolean('caution_remboursee')->default(false)->after('montant_total_reparation');
            $table->decimal('reste_a_payer', 15, 2)->default(0)->after('caution_remboursee');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('etats_des_lieux', function (Blueprint $table) {
            $table->dropColumn(['montant_total_reparation', 'caution_remboursee', 'reste_a_payer']);
        });
    }
};
