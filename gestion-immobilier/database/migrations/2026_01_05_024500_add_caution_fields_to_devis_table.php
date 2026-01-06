<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('devis', function (Blueprint $table) {
            $table->decimal('caution_deduite', 15, 2)->default(0)->after('montant_total');
            $table->decimal('solde_a_payer', 15, 2)->default(0)->after('caution_deduite');
        });
    }

    public function down(): void
    {
        Schema::table('devis', function (Blueprint $table) {
            $table->dropColumn(['caution_deduite', 'solde_a_payer']);
        });
    }
};
