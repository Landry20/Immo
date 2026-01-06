<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EtatDesLieux;
use Illuminate\Http\Request;
use App\Helpers\AuthorizationHelper;
use App\Http\Controllers\Api\HistoriqueController;
use Barryvdh\DomPDF\Facade\Pdf;

class EtatDesLieuxController extends Controller
{
    public function index()
    {
        $etats = EtatDesLieux::with(['location', 'logement', 'lokataire'])->get();
        return response()->json($etats);
    }

    public function store(Request $request)
    {
        if (!AuthorizationHelper::check('etat_des_lieux', 'create')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $data = $request->validate([
            'location_id' => 'nullable|exists:locations,id',
            'logement_id' => 'required|exists:logements,id',
            'lokataire_id' => 'required|exists:lokataires,id',
            'type' => 'required|in:entree,sortie',
            'date_constat' => 'required|date',
            'commentaire' => 'nullable|string',
            'items' => 'nullable|array',
            'montant_total_reparation' => 'nullable|numeric',
            'caution_remboursee' => 'nullable|boolean',
            'reste_a_payer' => 'nullable|numeric',
        ]);

        $etat = EtatDesLieux::create($data);

        HistoriqueController::log('etat_des_lieux', 'cree', "État des lieux ({$etat->type}) créé pour le logement ID: {$etat->logement_id}");

        return response()->json([
            'message' => 'État des lieux enregistré avec succès',
            'etat' => $etat->load(['location', 'logement', 'lokataire'])
        ], 201);
    }

    public function update(Request $request, $id)
    {
        if (!AuthorizationHelper::check('etat_des_lieux', 'update')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $etat = EtatDesLieux::findOrFail($id);

        $data = $request->validate([
            'location_id' => 'nullable|exists:locations,id',
            'logement_id' => 'required|exists:logements,id',
            'lokataire_id' => 'required|exists:lokataires,id',
            'type' => 'required|in:entree,sortie',
            'date_constat' => 'required|date',
            'commentaire' => 'nullable|string',
            'items' => 'nullable|array',
            'montant_total_reparation' => 'nullable|numeric',
            'caution_remboursee' => 'nullable|boolean',
            'reste_a_payer' => 'nullable|numeric',
        ]);

        $etat->update($data);

        HistoriqueController::log('etat_des_lieux', 'modifie', "État des lieux ID: {$etat->id} modifié");

        return response()->json([
            'message' => 'État des lieux mis à jour avec succès',
            'etat' => $etat->load(['location', 'logement', 'lokataire'])
        ]);
    }

    public function exportPdf($id)
    {
        $etat = EtatDesLieux::with(['location', 'logement.proprietaire', 'lokataire'])->findOrFail($id);
        
        $pdf = Pdf::loadView('pdf.etat_des_lieux_rapport', compact('etat'));
        return $pdf->download("etat_des_lieux_{$etat->id}.pdf");
    }

    public function destroy($id)
    {
        if (!AuthorizationHelper::check('etat_des_lieux', 'delete')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $etat = EtatDesLieux::findOrFail($id);
        $etat->delete();

        HistoriqueController::log('etat_des_lieux', 'supprime', "État des lieux ID: {$id} supprimé");

        return response()->json(['message' => 'État des lieux supprimé avec succès']);
    }
}
