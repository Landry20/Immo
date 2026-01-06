<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use App\Models\Logement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Contrôleur gérant les contrats de location.
 */
class LocationController extends Controller
{
    /**
     * Liste toutes les locations avec les détails du logement et du locataire.
     */
    public function index()
    {
        $locations = Location::with(['logement', 'locataire'])
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($locations);
    }

    /**
     * Enregistre un nouveau contrat de location.
     * Vérifie si le logement est libre et met à jour son statut après signature.
     */
    public function store(Request $request)
    {
        $request->validate([
            'logement_id' => 'required|exists:logements,id',
            'locataire_id' => 'required|exists:lokataires,id',
            'date_debut' => 'required|date',
            'date_fin' => 'nullable|date|after:date_debut',
            'montant_loyer' => 'required|integer|min:0',
            'caution_versee' => 'nullable|integer|min:0',
        ]);

        $existing = Location::where('logement_id', $request->logement_id)
            ->where('statut', 'actif')
            ->first();

        if ($existing) {
            return response()->json(['message' => 'Ce logement est déjà loué.'], 422);
        }

        try {
            DB::beginTransaction();

            $location = Location::create([
                'logement_id' => $request->logement_id,
                'locataire_id' => $request->locataire_id,
                'date_debut' => $request->date_debut,
                'date_fin' => $request->date_fin,
                'montant_loyer' => $request->montant_loyer,
                'caution_versee' => $request->caution_versee,
                'statut' => 'actif'
            ]);

            Logement::where('id', $request->logement_id)->update(['statut' => 'occupe']);

            DB::commit();

            return response()->json([
                'message' => 'Location créée avec succès',
                'location' => $location
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur lors de la création de la location', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Termine un contrat de location et libère le logement.
     */
    public function terminate(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        
        if ($location->statut !== 'actif') {
            return response()->json(['message' => 'Cette location est déjà terminée.'], 422);
        }

        try {
            DB::beginTransaction();

            $location->update([
                'statut' => 'termine',
                'date_fin' => now()
            ]);

            Logement::where('id', $location->logement_id)->update(['statut' => 'libre']);

            DB::commit();

            return response()->json(['message' => 'Location terminée avec succès']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Erreur lors de la terminaison', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Modifie les termes financiers ou les dates d'un contrat de location.
     */
    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);

        $request->validate([
            'date_debut' => 'required|date',
            'date_fin' => 'nullable|date|after:date_debut',
            'montant_loyer' => 'required|integer|min:0',
            'caution_versee' => 'nullable|integer|min:0',
        ]);

        $location->update($request->only(['date_debut', 'date_fin', 'montant_loyer', 'caution_versee']));
        
        return response()->json(['message' => 'Location modifiée avec succès', 'location' => $location]);
    }

    /**
     * Alterne le statut d'un contrat entre "actif" et "suspendu".
     */
    public function toggleStatus(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        
        if ($location->statut === 'actif') {
            $location->update([
                'statut' => 'suspendu',
                'suspended_at' => now(),
            ]);
            \App\Http\Controllers\Api\HistoriqueController::log('location', 'suspendu', "Contrat suspendu pour {$location->logement->titre} ({$location->locataire->nom_complet})");
        } elseif ($location->statut === 'suspendu') {
             $location->update([
                'statut' => 'actif',
                'reactivated_at' => now(),
            ]);
            \App\Http\Controllers\Api\HistoriqueController::log('location', 'active', "Contrat réactivé pour {$location->logement->titre} ({$location->locataire->nom_complet})");
        } else {
            return response()->json(['message' => 'Action impossible pour ce statut (terminé/résilié).'], 422);
        }

        return response()->json(['message' => 'Statut mis à jour', 'location' => $location]);
    }
}
