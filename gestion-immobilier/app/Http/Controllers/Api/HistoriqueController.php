<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Historique;
use Illuminate\Http\Request;

class HistoriqueController extends Controller
{
    public function index(Request $request)
    {
        $authUser = request()->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut voir l\'historique.'
            ], 403);
        }

        $query = Historique::with('user');

        // Filtrer par type
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Filtrer par action
        if ($request->has('action')) {
            $query->where('action', $request->action);
        }

        // Filtrer par date
        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $historique = $query->orderBy('created_at', 'desc')->get();

        return response()->json($historique);
    }

    public static function log($type, $action, $description, $montant = null, $details = null, $metadata = null)
    {
        $user = auth()->user();
        
        Historique::create([
            'user_id' => $user ? $user->id : null,
            'type' => $type,
            'action' => $action,
            'description' => $description,
            'montant' => $montant,
            'details' => $details,
            'metadata' => $metadata,
        ]);
    }
}

