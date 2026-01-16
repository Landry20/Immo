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
        $tables = [
            'users',
            'proprietaires',
            'logements',
            'lokataires',
            'prestations',
            'locations',
            'etats_des_lieux',
            'notifications',
            'messages',
            'devis',
            'commissions',
            'historique',
            'autorisations'
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->foreignId('immobiliere_id')->nullable()->constrained('immobilieres')->onDelete('cascade');
            });
        }
    }

    public function down(): void
    {
        $tables = [
            'users',
            'proprietaires',
            'logements',
            'lokataires',
            'prestations',
            'locations',
            'etats_des_lieux',
            'notifications',
            'messages',
            'devis',
            'commissions',
            'historique',
            'autorisations'
        ];

        foreach ($tables as $tableName) {
            Schema::table($tableName, function (Blueprint $table) {
                $table->dropForeign([ 'immobiliere_id' ]);
                $table->dropColumn('immobiliere_id');
            });
        }
    }
};
