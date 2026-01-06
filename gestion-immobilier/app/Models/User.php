<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Modèle représentant un utilisateur du système (Admin, Employé, etc.)
 */
class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    /**
     * Les attributs qui peuvent être assignés en masse.
     * Inclut les informations de profil, d'authentification et de rôle.
     */
    protected $fillable = [
        'nom_complet',
        'email',
        'contact',
        'password',
        'role',
        'statut',
        'permissions',
        'visible_password',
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
