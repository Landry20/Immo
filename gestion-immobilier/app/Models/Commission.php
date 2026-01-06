<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Commission extends Model
{
    use HasFactory;

    protected $fillable = [
        'prestation_id',
        'montant_paiement',
        'taux_commission',
        'montant_commission',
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

