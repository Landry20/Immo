<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class AdminSeeder extends Seeder
{
    public function run()
    {
        // Check if the user already exists to update it, or create new
        $user = User::where('email', 'admin@riad.com')->first();

        if ($user) {
            $user->update([
                'password' => 'admin123', // Will be hashed by mutator
                'nom_complet' => 'Riad Admin',
                'role' => 'admin',
                'statut' => true,
            ]);
        } else {
            User::create([
                'nom_complet' => 'Riad Admin',
                'email' => 'admin@riad.com',
                'contact' => '0700000000',
                'password' => 'admin123',
                'role' => 'admin',
                'statut' => true,
            ]);
        }
    }
}
