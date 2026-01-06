<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Commune extends Model
{
    use HasFactory;

    protected $fillable = ['ville_id', 'nom'];

    public function ville()
    {
        return $this->belongsTo(Ville::class);
    }
}
