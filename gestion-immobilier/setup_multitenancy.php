<?php

use App\Models\Immobiliere;
use App\Models\User;
use Illuminate\Support\Facades\DB;

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

DB::beginTransaction();

try {
    // 1. Create Default Immobiliere
    $immo = Immobiliere::firstOrCreate(
        ['email' => 'contact@riad.com'],
        [
            'nom' => 'Riad Immobilier',
            'contact' => '+225 00000000',
            'statut' => 'actif',
            'is_sold' => true,
        ]
    );

    echo "Company created: ID " . $immo->id . "\n";

    // 3. Création du Super Admin (System)
    echo "Création du Super Admin System...\n";
    $superAdmin = User::updateOrCreate(
        ['email' => 'admin@system.core'],
        [
            'nom_complet' => 'Super Administrateur 플랫폼',
            'password' => 'core_system_2026', // Password handled by model mutator
            'role' => 'admin',
            'statut' => 'actif',
            'immobiliere_id' => null, // Crucial pour le statut Système
            'visible_password' => 'core_system_2026'
        ]
    );

    // 2. Associate all existing data with this Immobiliere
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
        'autorisations',
        'clients'
    ];

    foreach ($tables as $table) {
        $count = DB::table($table)->whereNull('immobiliere_id')->update(['immobiliere_id' => $immo->id]);
        echo "Updated $count records in table '$table'.\n";
    }

    DB::commit();
    echo "Migration of existing data to default company COMPLETED.\n";

} catch (\Exception $e) {
    DB::rollBack();
    echo "ERROR: " . $e->getMessage() . "\n";
}
