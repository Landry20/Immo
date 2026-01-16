<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DevisItem extends Model
{
    use HasFactory;

    protected $table = 'devis_items';

    protected $fillable = [
        'devis_id',
        'item',
        'prix',
    ];

    public function devis()
    {
        return $this->belongsTo(Devis::class);
    }
}
