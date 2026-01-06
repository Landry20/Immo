<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Commission;
use App\Models\Prestation;
use Illuminate\Http\Request;

class CommissionController extends Controller
{
    public function index()
    {
        $authUser = request()->user();

        // if (!$authUser || $authUser->role !== 'admin') {
        //     return response()->json([
        //         'message' => 'Accès refusé : seul un administrateur peut voir les commissions.'
        //     ], 403);
        // }

        $commissions = Commission::with(['prestation.lokataire', 'prestation.logement'])
            ->orderBy('date_calcul', 'desc')
            ->get();

        return response()->json($commissions);
    }

    public function calculateFromPrestation($prestationId)
    {
        $authUser = request()->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut calculer les commissions.'
            ], 403);
        }

        $prestation = Prestation::findOrFail($prestationId);

        // Vérifier si une commission existe déjà
        $existingCommission = Commission::where('prestation_id', $prestationId)->first();
        
        if ($existingCommission) {
            return response()->json([
                'message' => 'Une commission existe déjà pour cette prestation.',
                'commission' => $existingCommission
            ], 400);
        }

        $tauxCommission = 10.00; // Taux par défaut de 10%
        $montantCommission = ($prestation->montant * $tauxCommission) / 100;

        $commission = Commission::create([
            'prestation_id' => $prestationId,
            'montant_paiement' => $prestation->montant,
            'taux_commission' => $tauxCommission,
            'montant_commission' => $montantCommission,
            'date_calcul' => now(),
        ]);

        return response()->json([
            'message' => 'Commission calculée avec succès',
            'commission' => $commission->load(['prestation.lokataire', 'prestation.logement'])
        ], 201);
    }

    public function getStats()
    {
        $authUser = request()->user();

        // if (!$authUser || $authUser->role !== 'admin') {
        //     return response()->json([
        //         'message' => 'Accès refusé : seul un administrateur peut voir les statistiques.'
        //     ], 403);
        // }

        $totalCommissions = Commission::sum('montant_commission');
        $totalPaiements = Commission::sum('montant_paiement');
        $count = Commission::count();

        return response()->json([
            'total_commissions' => $totalCommissions,
            'total_paiements' => $totalPaiements,
            'nombre_commissions' => $count,
        ]);
    }
}

