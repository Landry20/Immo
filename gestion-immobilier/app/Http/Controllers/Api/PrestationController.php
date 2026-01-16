<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Prestation;
use App\Models\Logement;
use App\Helpers\AuthorizationHelper;
use App\Http\Controllers\Api\HistoriqueController;
use Barryvdh\DomPDF\Facade\Pdf;

/**
 * Contrôleur gérant les prestations de service.
 */
class PrestationController extends Controller
{
    /**
     * Liste toutes les prestations de l'agence.
     */
    public function index(Request $request)
    {
        $prestations = Prestation::with(['proprietaire', 'logement', 'lokataire'])
            ->whereHas('logement', function ($query) use ($request) {
                $query->where('immobiliere_id', $request->user()->immobiliere_id);
            })
            ->get();
        return response()->json($prestations);
    }

    /**
     * Enregistre une nouvelle prestation.
     * Met à jour le statut du logement en "occupé" si la prestation est active.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'proprietaire_id' => 'required|exists:proprietaires,id',
            'logement_id' => 'required|exists:logements,id',
            'lokataire_id' => 'required|exists:lokataires,id',
            'libelle_prestation' => 'required|string|max:255',
            'prestataire' => 'required|string|max:255',
            'montant' => 'required|numeric|min:0',
            'date_entree' => 'required|date',
            'statut' => 'nullable|in:actif,en_attente',
            'commission_percentage' => 'nullable|numeric|min:0|max:100',
            'commission_amount' => 'nullable|numeric|min:0',
            'tax_amount' => 'nullable|numeric|min:0',
        ]);

        // Security: Ensure relationships belong to Agency
        $logement = Logement::where('id', $request->logement_id)
                            ->where('immobiliere_id', $request->user()->immobiliere_id)
                            ->firstOrFail();

        $data['statut'] = $data['statut'] ?? 'en_attente';

        $prestation = Prestation::create($data);

        if ($prestation->statut === 'actif') {
            $logement->update(['statut' => 'occupé']);
        }

        HistoriqueController::log('prestation', 'cree', "Prestation créée - Montant: {$prestation->montant} FCFA", $prestation->montant);

        return response()->json([
            'message' => 'Prestation enregistrée avec succès',
            'prestation' => $prestation
        ], 201);
    }

    /**
     * Met à jour une prestation existante.
     * Vérifie les autorisations et ajuste le statut du logement associé.
     */
    public function update(Request $request, $id)
    {
        if (!AuthorizationHelper::check('prestation', 'update')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope resolution
        $prestation = Prestation::whereHas('logement', function ($q) use ($request) {
            $q->where('immobiliere_id', $request->user()->immobiliere_id);
        })->findOrFail($id);

        $data = $request->validate([
            'proprietaire_id' => 'required|exists:proprietaires,id',
            'logement_id' => 'required|exists:logements,id',
            'lokataire_id' => 'required|exists:lokataires,id',
            'libelle_prestation' => 'required|string|max:255',
            'prestataire' => 'required|string|max:255',
            'montant' => 'required|numeric|min:0',
            'date_entree' => 'required|date',
            'statut' => 'required|in:actif,en_attente',
        ]);

        $prestation->update($data);

        $logement = Logement::find($prestation->logement_id);
        if ($data['statut'] === 'actif') {
            $logement->update(['statut' => 'occupé']);
        } else {
            $logement->update(['statut' => 'libre']);
        }

        return response()->json([
            'message' => 'Prestation mise à jour avec succès',
            'prestation' => $prestation
        ]);
    }

    /**
     * Supprime une prestation et libère le logement associé.
     */
    public function destroy($id)
    {
        if (!AuthorizationHelper::check('prestation', 'delete')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope resolution via auth() helper
        $prestation = Prestation::whereHas('logement', function ($q) {
            $q->where('immobiliere_id', auth()->user()->immobiliere_id);
        })->findOrFail($id);

        $logement = Logement::find($prestation->logement_id);

        if ($logement) {
            $logement->update(['statut' => 'libre']);
        }

        $prestation->delete();

        return response()->json(['message' => 'Prestation supprimée avec succès']);
    }

    /**
     * Génère un reçu de paiement PDF pour une prestation.
     */
    public function generateReceipt($id)
    {
        // Scope resolution via auth()
        $prestation = Prestation::with(['proprietaire', 'logement', 'lokataire'])
            ->whereHas('logement', function ($q) {
                $q->where('immobiliere_id', auth()->user()->immobiliere_id);
            })
            ->findOrFail($id);

        $pdf = Pdf::loadView('pdf.paiement_recu', compact('prestation'));
        return $pdf->download('recu_paiement_' . $prestation->id . '.pdf');
    }

    /**
     * Exporte l'historique des prestations sous format PDF.
     * Applique les filtres : ville, commune, période, statut.
     */
    public function exportHistory(Request $request)
    {
        $query = Prestation::with(['proprietaire', 'logement', 'lokataire'])
                 ->whereHas('logement', function ($q) use ($request) {
                     $q->where('immobiliere_id', $request->user()->immobiliere_id);
                 });

        // Filtres
        if ($request->filled('ville')) {
            $ville = $request->ville;
            $query->whereHas('logement', function ($q) use ($ville) {
                $q->where('ville', $ville);
            });
        }

        if ($request->filled('commune') && $request->commune !== 'all') {
            $commune = $request->commune;
            $query->whereHas('logement', function ($q) use ($commune) {
                $q->where('commune', $commune);
            });
        }

        if ($request->filled('statut') && $request->statut !== 'all') {
            if ($request->statut === 'paid') {
                $query->where('statut', 'actif');
            } elseif ($request->statut === 'unpaid') {
                $query->where('statut', 'en_attente');
            }
        }

        // Filtre Période
        if ($request->filled('period_type') && $request->filled('period_value')) {
            $type = $request->period_type;
            $value = $request->period_value; // e.g., '2026-01', '2026', '2026-Q1'

            if ($type === 'month') {
                $query->where('date_entree', 'like', "$value%");
            } elseif ($type === 'year') {
                $query->where('date_entree', 'like', "$value%");
            } elseif ($type === 'quarter') {
                // value format: YYYY-QX
                list($year, $quarterFull) = explode('-', $value);
                $quarter = substr($quarterFull, 1); // Q1 -> 1
                $startMonth = ($quarter - 1) * 3 + 1;
                $endMonth = $startMonth + 2;

                $query->whereYear('date_entree', $year)
                      ->whereMonth('date_entree', '>=', $startMonth)
                      ->whereMonth('date_entree', '<=', $endMonth);
            }
        }

        $prestations = $query->orderBy('date_entree', 'desc')->get();
        $filters = [
            'ville' => $request->ville ?? 'Toutes',
            'commune' => $request->commune !== 'all' ? $request->commune : 'Toutes',
            'periode' => "{$request->period_type} {$request->period_value}",
            'statut' => $request->statut
        ];

        $pdf = Pdf::loadView('pdf.payouts_history', compact('prestations', 'filters'));
        return $pdf->download('historique_payouts_' . date('Y_m_d_H_i') . '.pdf');
    }
}
