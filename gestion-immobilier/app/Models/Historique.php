<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\BelongsToImmobiliere;

class Historique extends Model
{
    use HasFactory;
    use BelongsToImmobiliere;

    protected $table = 'historique';

    protected $fillable = [
        'user_id',
        'action',
        'description',
        'ip_address',
        'immobiliere_id',
        'montant',
        'details',
        'metadata',
    ];

    protected $casts = [
        'montant' => 'decimal:2',
        'metadata' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

