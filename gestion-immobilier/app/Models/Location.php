<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle représentant une location (bail entre un locataire et un logement)
 */
class Location extends Model
{
    use HasFactory;

    /**
     * Les attributs qui peuvent être assignés en masse.
     * Gère les dates, le montant du loyer, la caution et le statut de la location.
     */
    protected $fillable = [
        'logement_id',
        'locataire_id',
        'date_debut',
        'date_fin',
        'montant_loyer',
        'caution_versee',
        'statut',
    ];

    /**
     * Relation : La location concerne un logement spécifique.
     */
    public function logement()
    {
        return $this->belongsTo(Logement::class);
    }

    /**
     * Relation : La location est liée à un locataire.
     */
    public function locataire()
    {
        return $this->belongsTo(Lokataire::class);
    }
}
