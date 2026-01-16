<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('commissions')) {
            Schema::create('commissions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('prestation_id')->constrained('prestations')->onDelete('cascade');
                $table->decimal('montant_paiement', 10, 2);
                $table->decimal('taux_commission', 5, 2)->default(10.00);
                $table->decimal('montant_commission', 10, 2);
                $table->date('date_calcul');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('commissions');
    }
};

