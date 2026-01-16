<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\BelongsToImmobiliere;

class Message extends Model
{
    use HasFactory;
    use BelongsToImmobiliere;

    protected $fillable = [
        'client_id',
        'user_id',
        'logement_id',
        'message',
        'sender_type',
        'is_read',
        'immobiliere_id',
    ];

    protected $casts = [
        'is_read' => 'boolean',
    ];

    // Relations
    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function logement()
    {
        return $this->belongsTo(Logement::class);
    }
}

