<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('devis')) {
            Schema::create('devis', function (Blueprint $table) {
                $table->id();
                $table->foreignId('logement_id')->nullable()->constrained('logements')->onDelete('set null');
                $table->foreignId('lokataire_id')->nullable()->constrained('lokataires')->onDelete('set null');
                $table->text('description')->nullable();
                $table->decimal('montant_total', 10, 2)->default(0);
                $table->decimal('montant_paye', 10, 2)->default(0);
                $table->date('date_devis');
                $table->enum('statut', ['en_attente', 'partiellement_paye', 'paye', 'rejete'])->default('en_attente');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('devis');
    }
};

