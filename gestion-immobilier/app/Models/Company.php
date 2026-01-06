<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Company extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'secteur',
        'contact',
        'email',
        'statut',
    ];
    //
}
