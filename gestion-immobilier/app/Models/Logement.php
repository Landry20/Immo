<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle représentant un bien immobilier (logement)
 */
class Logement extends Model
{
    use HasFactory;

    /**
     * Les attributs qui peuvent être assignés en masse.
     * Contient les informations descriptives, géographiques et financières du bien.
     */
    protected $fillable = [
        'proprietaire_id',
        'titre',
        'ville',
        'commune',
        'adresse',
        'type_maison',
        'categorie',
        'prix',
        'mois_caution',
        'mois_avance',
        'superficie',
        'image',
        'video',
        'statut',
    ];

    /**
     * Relation : Le logement appartient à un propriétaire.
     */
    public function proprietaire()
    {
        return $this->belongsTo(Proprietaire::class);
    }
}
