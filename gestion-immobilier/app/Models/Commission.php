<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use App\Traits\BelongsToImmobiliere;

class Commission extends Model
{
    use HasFactory;
    use BelongsToImmobiliere;

    protected $fillable = [
        'prestation_id',
        'montant_commission',
        'statut_paiement',
        'date_paiement',
        'immobiliere_id',
        'date_calcul',
    ];

    protected $casts = [
        'montant_paiement' => 'decimal:2',
        'taux_commission' => 'decimal:2',
        'montant_commission' => 'decimal:2',
        'date_calcul' => 'date',
    ];

    public function prestation()
    {
        return $this->belongsTo(Prestation::class);
    }
}

