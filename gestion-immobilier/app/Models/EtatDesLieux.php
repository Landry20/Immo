<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

use App\Traits\BelongsToImmobiliere;

class EtatDesLieux extends Model
{
    use BelongsToImmobiliere;

    protected $table = 'etats_des_lieux';

    protected $fillable = [
        'location_id',
        'logement_id',
        'lokataire_id',
        'type',
        'date_constat',
        'commentaire',
        'items',
        'montant_total_reparation',
        'caution_remboursee',
        'reste_a_payer',
        'immobiliere_id',
    ];

    protected $casts = [
        'items' => 'array',
        'date_constat' => 'date',
        'montant_total_reparation' => 'decimal:2',
        'caution_remboursee' => 'boolean',
        'reste_a_payer' => 'decimal:2',
    ];

    public function location()
    {
        return $this->belongsTo(Location::class);
    }

    public function logement()
    {
        return $this->belongsTo(Logement::class);
    }

    public function lokataire()
    {
        return $this->belongsTo(Lokataire::class);
    }
}
