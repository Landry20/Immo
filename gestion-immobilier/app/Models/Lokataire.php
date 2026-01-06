<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Lokataire extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom_complet',
        'numero',
        'email',
        'carte_identite',
        'numero_piece',
        'photo',
        'profession',
        'statut',
    ];
}
