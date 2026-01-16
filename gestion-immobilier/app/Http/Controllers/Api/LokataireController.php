<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Lokataire;
use Illuminate\Support\Facades\Storage;
use App\Helpers\AuthorizationHelper;
class LokataireController extends Controller
{
    // --- LISTER TOUS LES LOCATAIRES ---
    public function index(Request $request)
    {
        return response()->json(Lokataire::where('immobiliere_id', $request->user()->immobiliere_id)->get());
    }

    // --- AJOUTER UN LOCATAIRE ---
    public function store(Request $request)
    {
        if (!AuthorizationHelper::check('lokataire', 'create')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'numero' => 'required|string|max:50',
            'email' => 'nullable|email|max:255',
            'carte_identite' => 'required|string|in:CNI,Passeport,Permis',
            'numero_piece' => 'required|string|max:100',
            'photo' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'profession' => 'nullable|string|max:255',
        ]);

        if ($request->hasFile('photo')) {
            $data['photo'] = $request->file('photo')->store('lokataires/photos', 'public');
        }

        $data['statut'] = 'prêt';
        $data['immobiliere_id'] = $request->user()->immobiliere_id;

        $lokataire = Lokataire::create($data);

        return response()->json([
            'message' => 'Locataire ajouté avec succès',
            'lokataire' => $lokataire
        ], 201);
    }

    // --- MODIFIER UN LOCATAIRE ---
    public function update(Request $request, $id)
    {
        if (!AuthorizationHelper::check('lokataire', 'update')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $lokataire = Lokataire::where('immobiliere_id', $request->user()->immobiliere_id)
                              ->findOrFail($id);

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'numero' => 'required|string|max:50',
            'email' => 'nullable|email|max:255',
            'carte_identite' => 'required|string|in:CNI,Passeport,Permis',
            'numero_piece' => 'required|string|max:100',
            'photo' => 'nullable|file|mimes:jpg,jpeg,png|max:2048',
            'profession' => 'nullable|string|max:255',
        ]);

        if ($request->hasFile('photo')) {
            if ($lokataire->photo) Storage::disk('public')->delete($lokataire->photo);
            $data['photo'] = $request->file('photo')->store('lokataires/photos', 'public');
        }

        $lokataire->update($data);

        return response()->json([
            'message' => 'Locataire modifié avec succès',
            'lokataire' => $lokataire
        ]);
    }

    // --- SUPPRIMER UN LOCATAIRE ---
    public function destroy($id)
    {
        if (!AuthorizationHelper::check('lokataire', 'delete')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $lokataire = Lokataire::where('immobiliere_id', request()->user()->immobiliere_id)
                              ->findOrFail($id);

        if ($lokataire->photo) Storage::disk('public')->delete($lokataire->photo);
        $lokataire->delete();

        return response()->json(['message' => 'Locataire supprimé avec succès']);
    }

    // --- ACHEVER (changer le statut à "inactif") ---
    public function achever($id)
    {
        if (!AuthorizationHelper::check('lokataire', 'achever')) {
            return response()->json(['message' => 'Vous n\'avez pas les autorisations nécessaires'], 403);
        }

        $lokataire = Lokataire::where('immobiliere_id', request()->user()->immobiliere_id)
                              ->findOrFail($id);
        $lokataire->update(['statut' => 'inactif']);

        return response()->json([
            'message' => 'Locataire achevé avec succès',
            'lokataire' => $lokataire
        ]);
    }
}
