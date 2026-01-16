<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

use App\Traits\BelongsToImmobiliere;

class Autorisation extends Model
{
    use HasFactory;
    use BelongsToImmobiliere;

    protected $fillable = [
        'user_id',
        'menu_id',
        'peut_ajouter',
        'peut_modifier',
        'peut_supprimer',
        'acces_menu',
        'immobiliere_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function menu()
    {
        return $this->belongsTo(Menu::class);
    }
}
