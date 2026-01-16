<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Models\Immobiliere;

class AgencyController extends Controller
{
    /**
     * Met à jour le logo de l'agence connectée.
     */
    public function updateLogo(Request $request)
    {
        $user = $request->user();

        if (!$user->immobiliere_id) {
            return response()->json(['message' => 'Action non autorisée. Vous n\'êtes pas rattaché à une agence.'], 403);
        }

        $request->validate([
            'logo' => 'required|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
        ]);

        $immobiliere = Immobiliere::findOrFail($user->immobiliere_id);

        if ($request->hasFile('logo')) {
            // Supprimer l'ancien logo s'il existe
            if ($immobiliere->logo) {
                // On suppose que le logo est stocké relative à 'public/' ou non, 
                // ajustez selon votre configuration de stockage (e.g. 'logos/' vs 'public/logos/')
                // Ici on utilise le path stocké directement.
                Storage::disk('public')->delete(str_replace('/storage/', '', $immobiliere->logo));
            }

            $path = $request->file('logo')->store('logos', 'public');
            
            // Générer l'URL complète ou relative selon votre convention. 
            // Ici on stocke l'URL accessible publiquement via le lien symbolique storage.
            $url = '/storage/' . $path;

            $immobiliere->logo = $url;
            $immobiliere->save();
        }

        return response()->json([
            'message' => 'Logo mis à jour avec succès.',
            'logo_url' => $immobiliere->logo
        ]);
    }

    /**
     * Récupère les informations de l'agence connectée.
     */
    public function show(Request $request)
    {
        $user = $request->user();

        if (!$user->immobiliere_id) {
            return response()->json(['message' => 'Non rattaché à une agence.'], 403);
        }

        return response()->json($user->immobiliere); // L'immobiliere est déjà chargée via le middleware ou Auth
    }
}
