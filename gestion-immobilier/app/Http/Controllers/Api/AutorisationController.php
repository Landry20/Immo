<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Autorisation;
use App\Models\Menu;
use App\Models\User;

class AutorisationController extends Controller
{
    // --- Lister toutes les autorisations d’un employé ---
    public function index($userId)
    {
        $autorisations = Autorisation::with('menu')
            ->where('user_id', $userId)
            ->get();

        return response()->json($autorisations);
    }

    // --- Donner ou modifier les autorisations d’un employé ---
    public function storeOrUpdate(Request $request, $userId)
    {
        $data = $request->validate([
            'autorisations' => 'required|array',
            'autorisations.*.menu_id' => 'required|exists:menus,id',
            'autorisations.*.acces_menu' => 'boolean',
            'autorisations.*.peut_ajouter' => 'boolean',
            'autorisations.*.peut_modifier' => 'boolean',
            'autorisations.*.peut_supprimer' => 'boolean',
        ]);

        foreach ($data['autorisations'] as $item) {
            Autorisation::updateOrCreate(
                ['user_id' => $userId, 'menu_id' => $item['menu_id']],
                [
                    'acces_menu' => $item['acces_menu'] ?? false,
                    'peut_ajouter' => $item['peut_ajouter'] ?? false,
                    'peut_modifier' => $item['peut_modifier'] ?? false,
                    'peut_supprimer' => $item['peut_supprimer'] ?? false,
                ]
            );
        }

        return response()->json(['message' => 'Autorisations mises à jour avec succès']);
    }

    // --- Supprimer toutes les autorisations d’un employé ---
    public function destroy($userId)
    {
        Autorisation::where('user_id', $userId)->delete();
        return response()->json(['message' => 'Autorisations supprimées avec succès']);
    }
}
