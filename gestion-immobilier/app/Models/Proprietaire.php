<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Proprietaire extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom_complet',
        'contact',
        'ville',
        'commune',
        'type_piece',
        'photo_piece_recto',
        'photo_piece_verso',
        'numero_piece_identite',
        'statut',
    ];

    // Relation: un propriétaire a plusieurs logements
    public function logements()
    {
        return $this->hasMany(Logement::class);
    }
}
