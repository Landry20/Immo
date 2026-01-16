<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modèle représentant une prestation de service (travaux, maintenance, etc.)
 */
use App\Traits\BelongsToImmobiliere;

/**
 * Modèle représentant une prestation de service (travaux, maintenance, etc.)
 */
class Prestation extends Model
{
    use HasFactory, BelongsToImmobiliere;

    /**
     * Les attributs qui peuvent être assignés en masse.
     * Inclut les IDs liés au propriétaire, au logement et au locataire,
     * ainsi que les détails de la prestation (libellé, prestataire, montant, date, statut).
     */
    protected $fillable = [
        'proprietaire_id',
        'logement_id',
        'lokataire_id',
        'libelle_prestation',
        'prestataire',
        'montant',
        'commission_percentage',
        'commission_amount',
        'tax_amount',
        'date_entree',
        'statut',
        'immobiliere_id',
    ];

    /**
     * Relation : Une prestation appartient à un propriétaire.
     */
    public function proprietaire()
    {
        return $this->belongsTo(Proprietaire::class);
    }

    /**
     * Relation : Une prestation est liée à un logement spécifique.
     */
    public function logement()
    {
        return $this->belongsTo(Logement::class);
    }

    /**
     * Relation : Une prestation peut être liée à un locataire.
     */
    public function lokataire()
    {
        return $this->belongsTo(Lokataire::class);
    }
}
