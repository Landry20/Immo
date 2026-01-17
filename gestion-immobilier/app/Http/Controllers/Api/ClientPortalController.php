<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Location;
use App\Models\Logement;
use App\Models\Client;
use App\Models\Proprietaire;
use App\Models\Lokataire;
use App\Models\Prestation;
use App\Models\Immobiliere;
use Illuminate\Support\Facades\Auth;
use Barryvdh\DomPDF\Facade\Pdf;

class ClientPortalController extends Controller
{
    /**
     * Récupère les données du dashboard selon le type de client.
     */
    public function getDashboard(Request $request)
    {
        $client = $request->user();
        if (!$client) {
            return response()->json(['message' => 'Non authentifié'], 401);
        }

        $data = [
            'client_type' => $client->client_type,
            'nom_complet' => $client->nom_complet,
        ];

        if ($client->client_type === 'proprietaire') {
            // Support multi-agences : Rechercher tous les profils propriétaires avec le même e-mail ou contact
            $proprietaires = Proprietaire::withoutGlobalScope('immobiliere')
                ->where('email', $client->email)
                ->orWhere('contact', $client->contact)
                ->get();

            $proprisIds = $proprietaires->pluck('id')->toArray();
            
            $stats = [
                'total_biens' => Logement::withoutGlobalScope('immobiliere')
                    ->whereIn('proprietaire_id', $proprisIds)->count(),
                'biens_loues' => Logement::withoutGlobalScope('immobiliere')
                    ->whereIn('proprietaire_id', $proprisIds)->where('statut', 'occupé')->count(),
                'revenus_totaux' => Prestation::withoutGlobalScope('immobiliere')
                    ->whereIn('proprietaire_id', $proprisIds)
                    ->where('statut', 'actif')
                    ->sum('montant'),
            ];

            $data['stats'] = $stats;
            $data['biens'] = Logement::withoutGlobalScope('immobiliere')
                ->whereIn('proprietaire_id', $proprisIds)
                ->with(['immobiliere']) // Inclure l'agence pour distinguer les biens
                ->latest()
                ->get();
            
        } elseif ($client->client_type === 'locataire') {
            // Correction ici : locataire_id (base) au lieu de lokataire_id
            $location = Location::where('locataire_id', $client->lokataire_id)
                ->with(['logement.immobiliere'])
                ->first();
            
            $data['location'] = $location;
            
            // Historique récent des quittances (3 dernières)
            $data['rent_history'] = Prestation::where('lokataire_id', $client->lokataire_id)
                ->where('libelle_prestation', 'like', '%Loyer%')
                ->with(['immobiliere'])
                ->latest()
                ->take(3)
                ->get();
        }

        return response()->json($data);
    }

    /**
     * Liste des biens pour un propriétaire.
     */
    public function getOwnerAssets()
    {
        $client = Auth::guard('sanctum')->user();
        if ($client->client_type !== 'proprietaire') return response()->json(['message' => 'Accès refusé'], 403);

        $logements = Logement::where('proprietaire_id', $client->proprietaire_id)
            ->with(['ville', 'commune'])
            ->get();

        return response()->json($logements);
    }

    /**
     * Historique des loyers pour un locataire.
     */
    public function getTenantRentHistory()
    {
        $client = Auth::guard('sanctum')->user();
        if ($client->client_type !== 'locataire') return response()->json(['message' => 'Accès refusé'], 403);

        $history = Prestation::where('lokataire_id', $client->lokataire_id)
            ->where('libelle_prestation', 'like', '%Loyer%')
            ->orderBy('date_entree', 'desc')
            ->get();

        return response()->json($history);
    }

    /**
     * Génère la quittance de loyer en PDF.
     */
    public function generateQuittance($id)
    {
        $prestation = Prestation::with(['logement', 'lokataire', 'immobiliere'])
            ->findOrFail($id);

        $immobiliere = $prestation->immobiliere;

        $data = [
            'numero' => 'QT-' . date('Y') . '-' . str_pad($prestation->id, 4, '0', STR_PAD_LEFT),
            'agence_nom' => $immobiliere->nom,
            'agence_adresse' => $immobiliere->adresse ?? 'Adresse non spécifiée',
            'agence_contact' => $immobiliere->contact ?? 'N/A',
            'agence_logo' => $immobiliere->logo,
            'locataire_nom' => $prestation->lokataire->nom_complet ?? 'N/A',
            'montant' => $prestation->montant,
            'loyer_nu' => $prestation->montant - ($prestation->tax_amount ?? 0),
            'charges' => $prestation->tax_amount ?? 0,
            'periode' => date('F Y', strtotime($prestation->date_entree)),
            'bien_adresse' => $prestation->logement->adresse,
            'ville' => $prestation->logement->ville->nom ?? 'Abidjan',
            'date' => date('d/m/Y'),
        ];

        $pdf = Pdf::loadView('pdf.quittance_loyer', $data);
        return $pdf->download('quittance_' . $data['numero'] . '.pdf');
    }

    /**
     * Génère le décompte propriétaire en PDF.
     */
    public function generateDecompte($id)
    {
        $client = Auth::guard('sanctum')->user();
        
        $prestations = Prestation::where('proprietaire_id', $client->proprietaire_id)
            ->where('statut', 'actif')
            ->with(['logement', 'lokataire'])
            ->get();

        $total_loyer = $prestations->sum('montant');
        $total_com = $prestations->sum('commission_amount');
        $total_net = $total_loyer - $total_com;

        $items = $prestations->map(function($p) {
            return [
                'bien' => $p->logement->nom,
                'locataire' => $p->lokataire->nom_complet,
                'loyer' => $p->montant,
                'com_agence' => $p->commission_amount,
                'net' => $p->montant - $p->commission_amount
            ];
        });

        $immobiliere = $client->immobiliere;

        $data = [
            'id' => date('Y-m') . '-' . $client->proprietaire_id,
            'periode' => date('F Y'),
            'agence_nom' => $immobiliere->nom,
            'proprietaire_nom' => $client->nom_complet,
            'proprietaire_adresse' => 'Abidjan',
            'date' => date('d/m/Y'),
            'total_loyer' => $total_loyer,
            'total_com' => $total_com,
            'total_net' => $total_net,
            'items' => $items
        ];

        $pdf = Pdf::loadView('pdf.decompte_proprietaire', $data);
        return $pdf->download('decompte_gestion_' . $data['id'] . '.pdf');
    }
}
