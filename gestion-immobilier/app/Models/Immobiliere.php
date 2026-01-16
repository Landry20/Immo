<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Modèle représentant une entreprise immobilière (Tenant)
 */
class Immobiliere extends Model
{
    protected $fillable = [
        'nom',
        'logo',
        'email',
        'contact',
        'statut',
        'is_sold',
        'expires_at',
        'ville_id',
        'commune_id',
    ];

    /**
     * Les attributs qui doivent être castés.
     */
    protected $casts = [
        'is_sold' => 'boolean',
        'expires_at' => 'datetime',
        'ville_id' => 'integer',
        'commune_id' => 'integer',
    ];

    public function ville()
    {
        return $this->belongsTo(Ville::class);
    }

    public function commune()
    {
        return $this->belongsTo(Commune::class);
    }

    /**
     * Relation : Une immobilière a plusieurs utilisateurs.
     */
    public function users()
    {
        return $this->hasMany(User::class);
    }
}
