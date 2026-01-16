<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Modèle représentant un utilisateur du système (Admin, Employé, etc.)
 */
use App\Traits\BelongsToImmobiliere;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable, BelongsToImmobiliere;

    protected $fillable = [
        'nom_complet',
        'email',
        'contact',
        'password',
        'role',
        'statut',
        'permissions',
        'visible_password',
        'immobiliere_id',
    ];

    /**
     * Les attributs qui doivent être castés.
     */
    protected $casts = [
        'permissions' => 'array',
    ];

    /**
     * Les attributs exclus du format JSON (secret).
     */
    protected $hidden = [
        'password',
    ];

    /**
     * Mutateur pour hacher automatiquement le mot de passe lors de sa définition.
     */
    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = bcrypt($value);
    }

    /**
     * Relation : Un utilisateur peut avoir plusieurs messages envoyés/reçus.
     */
    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
