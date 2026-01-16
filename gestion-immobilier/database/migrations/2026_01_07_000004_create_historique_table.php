<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('historique')) {
            Schema::create('historique', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
                $table->enum('type', ['paiement', 'devis', 'logement', 'locataire', 'proprietaire', 'prestation', 'commission']);
                $table->enum('action', ['cree', 'modifie', 'supprime', 'rejete', 'non_paye', 'paye', 'active', 'desactive']);
                $table->string('description');
                $table->decimal('montant', 10, 2)->nullable();
                $table->text('details')->nullable();
                $table->json('metadata')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('historique');
    }
};

