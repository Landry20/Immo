<?php

namespace App\Helpers;

use App\Models\Autorisation;
use App\Models\Menu;
use Illuminate\Support\Facades\Auth;

class AuthorizationHelper
{
    public static function check($menuName, $action)
    {
        $user = Auth::user();

        // Si l'utilisateur est admin => accès total
        if ($user->role === 'admin') {
            return true;
        }

        // On cherche le menu concerné
        $menu = Menu::where('nom', $menuName)->first();
        if (!$menu) return false;

        // On vérifie les autorisations de l'employé
        $permission = Autorisation::where('user_id', $user->id)
            ->where('menu_id', $menu->id)
            ->first();

        if (!$permission) return false;

        // Vérifie selon le type d'action
        return match ($action) {
            'create' => (bool) $permission->can_create,
            'edit'   => (bool) $permission->can_edit,
            'delete' => (bool) $permission->can_delete,
            'view'   => true,
            default  => false,
        };
    }
}
