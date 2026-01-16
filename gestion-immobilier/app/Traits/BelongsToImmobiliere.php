<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

trait BelongsToImmobiliere
{
    protected static function bootBelongsToImmobiliere()
    {
        // On create, set the immobiliere_id if authenticated
        static::creating(function ($model) {
            if (!$model->immobiliere_id && Auth::check()) {
                $model->immobiliere_id = Auth::user()->immobiliere_id;
            }
        });

        // Add global scope to filter queries
        static::addGlobalScope('immobiliere', function (Builder $builder) {
            if (Auth::check() && Auth::user()->immobiliere_id) {
                $builder->where('immobiliere_id', Auth::user()->immobiliere_id);
            }
        });
    }

    public function immobiliere()
    {
        return $this->belongsTo(\App\Models\Immobiliere::class, 'immobiliere_id');
    }
}
