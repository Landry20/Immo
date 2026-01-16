<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\BelongsToImmobiliere;

class Proprietaire extends Model
{
    use HasFactory;
    use BelongsToImmobiliere;

    protected $fillable = [
        'nom_complet',
        'email',
        'contact',
        'adresse',
        'type',
        'immobiliere_id',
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
