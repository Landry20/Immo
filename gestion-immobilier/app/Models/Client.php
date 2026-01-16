<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

use App\Traits\BelongsToImmobiliere;

class Client extends Authenticatable
{
    use HasApiTokens, Notifiable, BelongsToImmobiliere;

    protected $fillable = [
        'nom_complet',
        'email',
        'contact',
        'password',
        'statut',
        'immobiliere_id',
    ];

    protected $hidden = [
        'password',
    ];

    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = bcrypt($value);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
