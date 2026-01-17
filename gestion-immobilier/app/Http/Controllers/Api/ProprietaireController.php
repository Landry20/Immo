<?php

namespace App\Http\Controllers\Api;
use App\Helpers\AuthorizationHelper;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Proprietaire;
use App\Http\Controllers\Api\HistoriqueController;
use Illuminate\Support\Facades\Storage;

class ProprietaireController extends Controller
{
    // --- LISTER TOUS LES PROPRIÉTAIRES DE L'AGENCE ---
    public function index(Request $request)
    {
        $proprietaires = Proprietaire::where('immobiliere_id', $request->user()->immobiliere_id)
                                    ->withCount('logements')
                                    ->get();
        return response()->json($proprietaires);
    }

    // --- DÉTAILS D'UN PROPRIÉTAIRE ---
    public function show(Request $request, $id)
    {
        $proprietaire = Proprietaire::where('immobiliere_id', $request->user()->immobiliere_id)
                                    ->with('logements')
                                    ->findOrFail($id);
        return response()->json($proprietaire);
    }

    // --- AJOUTER UN PROPRIÉTAIRE ---
    public function store(Request $request)
    {
        if (!AuthorizationHelper::check('proprietaire', 'create')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'contact' => 'required|string', // Unique check should ideally be scoped, kept simple for now
            'ville' => 'nullable|string|max:255',
            'commune' => 'nullable|string|max:255',
            'type_piece' => 'nullable|string|in:CNI,Passeport,Permis',
            'numero_piece_identite' => 'required|string',
            'photo_piece_recto' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'photo_piece_verso' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
        ]);

        if ($request->hasFile('photo_piece_recto')) {
            $data['photo_piece_recto'] = $request->file('photo_piece_recto')->store('proprietaires/pieces', 'public');
        }

        if ($request->hasFile('photo_piece_verso')) {
            $data['photo_piece_verso'] = $request->file('photo_piece_verso')->store('proprietaires/pieces', 'public');
        }

        // Auto-assign Agency ID
        $data['immobiliere_id'] = $request->user()->immobiliere_id;

        $proprietaire = Proprietaire::create($data);

        HistoriqueController::log('proprietaire', 'cree', "Propriétaire créé: {$proprietaire->nom_complet}");

        return response()->json([
            'message' => 'Propriétaire enregistré avec succès',
            'proprietaire' => $proprietaire
        ], 201);
    }

    // --- MODIFIER UN PROPRIÉTAIRE ---
    public function update(Request $request, $id)
    {
        if (!AuthorizationHelper::check('proprietaire', 'update')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope to agency
        $proprietaire = Proprietaire::where('immobiliere_id', $request->user()->immobiliere_id)
                                    ->findOrFail($id);

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'contact' => 'required|string',
            'ville' => 'nullable|string|max:255',
            'commune' => 'nullable|string|max:255',
            'type_piece' => 'nullable|string|in:CNI,Passeport,Permis',
            'numero_piece_identite' => 'required|string',
            'photo_piece_recto' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'photo_piece_verso' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
        ]);

        if ($request->hasFile('photo_piece_recto')) {
            if ($proprietaire->photo_piece_recto) Storage::disk('public')->delete($proprietaire->photo_piece_recto);
            $data['photo_piece_recto'] = $request->file('photo_piece_recto')->store('proprietaires/pieces', 'public');
        }

        if ($request->hasFile('photo_piece_verso')) {
            if ($proprietaire->photo_piece_verso) Storage::disk('public')->delete($proprietaire->photo_piece_verso);
            $data['photo_piece_verso'] = $request->file('photo_piece_verso')->store('proprietaires/pieces', 'public');
        }

        $proprietaire->update($data);

        HistoriqueController::log('proprietaire', 'modifie', "Propriétaire modifié: {$proprietaire->nom_complet}");

        return response()->json([
            'message' => 'Propriétaire mis à jour avec succès',
            'proprietaire' => $proprietaire
        ]);
    }

    // --- SUPPRIMER UN PROPRIÉTAIRE ---
    public function destroy($id)
    {
        if (!AuthorizationHelper::check('proprietaire', 'delete')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope to agency via global helper
        $proprietaire = Proprietaire::where('immobiliere_id', request()->user()->immobiliere_id)
                                    ->findOrFail($id);

        $nom = $proprietaire->nom_complet;
        $proprietaire->delete();

        HistoriqueController::log('proprietaire', 'supprime', "Propriétaire supprimé: {$nom}");

        return response()->json(['message' => 'Propriétaire supprimé avec succès']);
    }

    // --- DÉSACTIVER OU ACTIVER UN PROPRIÉTAIRE ---
    public function toggleStatut($id)
    {
        if (!AuthorizationHelper::check('proprietaire', 'toggleStatut')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        // Scope to agency via global helper
        $proprietaire = Proprietaire::where('immobiliere_id', request()->user()->immobiliere_id)
                                    ->findOrFail($id);

        $proprietaire->statut = !$proprietaire->statut; // inverse le statut
        $proprietaire->save();

        return response()->json([
            'message' => $proprietaire->statut
                ? 'Propriétaire activé avec succès'
                : 'Propriétaire désactivé avec succès',
            'proprietaire' => $proprietaire
        ]);
    }
}
