<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\BelongsToImmobiliere;

class Devis extends Model
{
    use HasFactory, BelongsToImmobiliere;

    protected $table = 'devis';

    protected $fillable = [
        'logement_id',
        'lokataire_id',
        'description',
        'montant_total',
        'montant_paye',
        'date_devis',
        'statut',
        'immobiliere_id',
    ];

    public function items()
    {
        return $this->hasMany(DevisItem::class);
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
