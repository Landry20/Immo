<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Logement;
use Illuminate\Support\Facades\Storage;
use App\Helpers\AuthorizationHelper;
use App\Http\Controllers\Api\HistoriqueController;

/**
 * Contrôleur gérant les biens immobiliers (logements).
 */
class LogementController extends Controller
{
    /**
     * Liste tous les logements avec possibilité de filtrer par ville, commune ou statut.
     */
    /**
     * Liste tous les logements de l'agence connectée.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        
        // Force scope to current agency
        $query = Logement::with('proprietaire')
                        ->where('immobiliere_id', $user->immobiliere_id);

        if ($request->has('ville') && $request->ville) {
            $query->where('ville', 'LIKE', $request->ville);
        }
        if ($request->has('commune') && $request->commune) {
            $query->where('commune', 'LIKE', $request->commune);
        }
        if ($request->has('statut') && $request->statut) {
            $query->where('statut', $request->statut);
        }
        
        $logements = $query->orderBy('created_at', 'desc')->get();
        return response()->json($logements);
    }

    /**
     * Affiche les détails d'un logement spécifique (vérifie l'appartenance).
     */
    public function show(Request $request, $id)
    {
        $logement = Logement::with('proprietaire')
                            ->where('immobiliere_id', $request->user()->immobiliere_id)
                            ->findOrFail($id);
                            
        return response()->json($logement);
    }

    /**
     * Ajoute un nouveau logement pour l'agence connectée.
     */
    public function store(Request $request)
    {
        if (!AuthorizationHelper::check('logement', 'create')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $data = $request->validate([
            'proprietaire_id' => 'required|exists:proprietaires,id',
            'titre' => 'required|string|max:255',
            'ville' => 'required|string|max:255',
            'commune' => 'nullable|string|max:255',
            'adresse' => 'nullable|string|max:255',
            'type_maison' => 'required|string|max:255',
            'categorie' => 'required|in:vente,location',
            'prix' => 'required|numeric|min:0',
            'mois_caution' => 'nullable|integer|min:0',
            'superficie' => 'nullable|string|max:100',
            'image' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'video' => 'nullable|file|mimes:mp4,avi,mov|max:10240',
        ]);

        if ($request->hasFile('image')) {
            $data['image'] = $request->file('image')->store('logements/images', 'public');
        }

        if ($request->hasFile('video')) {
            $data['video'] = $request->file('video')->store('logements/videos', 'public');
        }

        $data['statut'] = 'libre';
        // Auto-assign Agency ID
        $data['immobiliere_id'] = $request->user()->immobiliere_id;

        $logement = Logement::create($data);

        HistoriqueController::log('logement', 'cree', "Logement créé: {$logement->titre}");

        return response()->json([
            'message' => 'Logement ajouté avec succès',
            'logement' => $logement
        ], 201);
    }

    /**
     * Modifie les informations d'un logement existant (si appartient à l'agence).
     * Remplace les fichiers médias si de nouveaux sont fournis.
     */
    public function update(Request $request, $id)
    {
        if (!AuthorizationHelper::check('logement', 'update')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope to agency
        $logement = Logement::where('immobiliere_id', $request->user()->immobiliere_id)
                            ->findOrFail($id);

        $data = $request->validate([
            'proprietaire_id' => 'required|exists:proprietaires,id',
            'titre' => 'required|string|max:255',
            'ville' => 'required|string|max:255',
            'commune' => 'nullable|string|max:255',
            'adresse' => 'nullable|string|max:255',
            'type_maison' => 'required|string|max:255',
            'categorie' => 'required|in:vente,location',
            'prix' => 'required|numeric|min:0',
            'mois_caution' => 'nullable|integer|min:0',
            'superficie' => 'nullable|string|max:100',
            'statut' => 'required|in:libre,occupe',
            'image' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'video' => 'nullable|file|mimes:mp4,avi,mov|max:10240',
        ]);

        if ($request->hasFile('image')) {
            if ($logement->image) Storage::disk('public')->delete($logement->image);
            $data['image'] = $request->file('image')->store('logements/images', 'public');
        }

        if ($request->hasFile('video')) {
            if ($logement->video) Storage::disk('public')->delete($logement->video);
            $data['video'] = $request->file('video')->store('logements/videos', 'public');
        }

        $logement->update($data);

        HistoriqueController::log('logement', 'modifie', "Logement modifié: {$logement->titre}");

        return response()->json([
            'message' => 'Logement modifié avec succès',
            'logement' => $logement
        ]);
    }

    /**
     * Supprime un logement de la base de données ainsi que ses fichiers associés (si appartient à l'agence).
     */
    public function destroy($id)
    {
        if (!AuthorizationHelper::check('logement', 'delete')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope to agency using global auth() helper since request is not injected by default in destroy
        $logement = Logement::where('immobiliere_id', auth()->user()->immobiliere_id)
                            ->findOrFail($id);

        if ($logement->image) Storage::disk('public')->delete($logement->image);
        if ($logement->video) Storage::disk('public')->delete($logement->video);

        $titre = $logement->titre;
        $logement->delete();

        HistoriqueController::log('logement', 'supprime', "Logement supprimé: {$titre}");

        return response()->json(['message' => 'Logement supprimé avec succès']);
    }

    /**
     * Génère un rapport PDF de la liste des logements filtrés.
     */
    public function exportPdf(Request $request)
    {
        $query = Logement::with('proprietaire');

        if ($request->has('ville') && $request->ville !== 'all') {
            $query->where('ville', $request->ville);
        }
        if ($request->has('commune') && $request->commune !== 'all') {
            $query->where('commune', $request->commune);
        }
        if ($request->has('proprietaire_id')) {
            $query->where('proprietaire_id', $request->proprietaire_id);
        }

        $logements = $query->get();

        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('pdf.logements', ['logements' => $logements]);
        $pdf->setPaper('a4', 'landscape');
        
        return $pdf->stream('logements-riad-immo.pdf');
    }
}
