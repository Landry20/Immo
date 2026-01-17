<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\BelongsToImmobiliere;

/**
 * Modèle représentant un bien immobilier (logement)
 */
class Logement extends Model
{
    use HasFactory, BelongsToImmobiliere;

    /**
     * Les attributs qui peuvent être assignés en masse.
     * Contient les informations descriptives, géographiques et financières du bien.
     */
    protected $fillable = [
        'proprietaire_id',
        'ville_id',
        'commune_id',
        'titre',
        'description',
        'adresse',
        'type',
        'prix_mensuel',
        'statut',
        'nb_pieces',
        'surface',
        'etage',
        'mois_caution',
        'mois_avance',
        'immobiliere_id',
    ];

    /**
     * Relation : Le logement appartient à un propriétaire.
     */
    public function proprietaire()
    {
        return $this->belongsTo(Proprietaire::class);
    }
}
