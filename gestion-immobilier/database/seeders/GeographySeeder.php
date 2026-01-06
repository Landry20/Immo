<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Ville;
use App\Models\Commune;

class GeographySeeder extends Seeder
{
    public function run()
    {
        // Abidjan et ses communes
        $abidjan = Ville::firstOrCreate(['nom' => 'Abidjan']);
        
        $communesAbidjan = [
            'Cocody', 'Yopougon', 'Abobo', 'Adjame', 'Koumassi', 
            'Marcory', 'Port-Bouet', 'Treichville', 'Attécoubé', 'Plateau',
            'Bingerville', 'Songon'
        ];

        foreach ($communesAbidjan as $nom) {
            Commune::firstOrCreate(['ville_id' => $abidjan->id, 'nom' => $nom]);
        }

        // Bouaké
        $bouake = Ville::firstOrCreate(['nom' => 'Bouaké']);
        $communesBouake = ['Air France', 'Kennedy', 'Broukro', 'Nimbo'];
        foreach ($communesBouake as $nom) {
            Commune::firstOrCreate(['ville_id' => $bouake->id, 'nom' => $nom]);
        }

        // Quelques autres villes
        Ville::firstOrCreate(['nom' => 'Yamoussoukro']);
        Ville::firstOrCreate(['nom' => 'San-Pédro']);
        Ville::firstOrCreate(['nom' => 'Daloa']);
        Ville::firstOrCreate(['nom' => 'Korhogo']);
    }
}
