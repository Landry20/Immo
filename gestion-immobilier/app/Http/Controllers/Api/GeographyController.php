<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ville;
use App\Models\Commune;
use Illuminate\Http\Request;

class GeographyController extends Controller
{
    public function getVilles()
    {
        return response()->json(Ville::orderBy('nom')->get());
    }

    public function getCommunes($villeId)
    {
        return response()->json(Commune::where('ville_id', $villeId)->orderBy('nom')->get());
    }
}
