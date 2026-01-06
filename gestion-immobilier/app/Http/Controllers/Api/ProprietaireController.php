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
    // --- LISTER TOUS LES PROPRIÉTAIRES ---
    public function index()
    {
        $proprietaires = Proprietaire::withCount('logements')->get();
        return response()->json($proprietaires);
    }

    // --- DÉTAILS D'UN PROPRIÉTAIRE ---
    public function show($id)
    {
        $proprietaire = Proprietaire::with('logements')->findOrFail($id);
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
            'contact' => 'required|string|unique:proprietaires,contact',
            'ville' => 'nullable|string|max:255',
            'commune' => 'nullable|string|max:255',
            'type_piece' => 'nullable|string|in:CNI,Passeport,Permis',
            'numero_piece_identite' => 'required|string|unique:proprietaires,numero_piece_identite',
            'photo_piece_recto' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'photo_piece_verso' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
        ]);

        if ($request->hasFile('photo_piece_recto')) {
            $data['photo_piece_recto'] = $request->file('photo_piece_recto')->store('proprietaires/pieces', 'public');
        }

        if ($request->hasFile('photo_piece_verso')) {
            $data['photo_piece_verso'] = $request->file('photo_piece_verso')->store('proprietaires/pieces', 'public');
        }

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

        $proprietaire = Proprietaire::findOrFail($id);

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'contact' => 'required|string|unique:proprietaires,contact,' . $proprietaire->id,
            'ville' => 'nullable|string|max:255',
            'commune' => 'nullable|string|max:255',
            'type_piece' => 'nullable|string|in:CNI,Passeport,Permis',
            'numero_piece_identite' => 'required|string|unique:proprietaires,numero_piece_identite,' . $proprietaire->id,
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

        $proprietaire = Proprietaire::findOrFail($id);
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

        $proprietaire = Proprietaire::findOrFail($id);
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
