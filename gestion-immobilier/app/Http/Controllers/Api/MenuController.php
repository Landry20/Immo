<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use Illuminate\Http\Request;

class MenuController extends Controller
{
    public function index()
    {
        $menus = Menu::all();
        return response()->json($menus);
    }

    public function store(Request $request)
    {
        $authUser = $request->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut créer des menus.'
            ], 403);
        }

        $data = $request->validate([
            'nom' => 'required|string|max:255|unique:menus,nom',
        ]);

        $menu = Menu::create($data);

        return response()->json([
            'message' => 'Menu créé avec succès',
            'menu' => $menu
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $authUser = $request->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut modifier des menus.'
            ], 403);
        }

        $menu = Menu::findOrFail($id);

        $data = $request->validate([
            'nom' => 'required|string|max:255|unique:menus,nom,' . $menu->id,
        ]);

        $menu->update($data);

        return response()->json([
            'message' => 'Menu modifié avec succès',
            'menu' => $menu
        ]);
    }

    public function destroy($id)
    {
        $authUser = request()->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut supprimer des menus.'
            ], 403);
        }

        $menu = Menu::findOrFail($id);
        $menu->delete();

        return response()->json(['message' => 'Menu supprimé avec succès']);
    }
}

