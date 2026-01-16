<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

try {
    $user = User::updateOrCreate(
        ['email' => 'admin@riad.com'],
        [
            'nom_complet' => 'Admin Riad',
            'password' => 'admin123',
            'role' => 'admin',
            'statut' => true,
            'visible_password' => 'admin123'
        ]
    );
    echo "User created/updated successfully: " . $user->email . "\n";
} catch (\Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
