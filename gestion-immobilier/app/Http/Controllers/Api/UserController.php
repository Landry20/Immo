<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index()
    {
        $authUser = request()->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut voir tous les utilisateurs.'
            ], 403);
        }

        $users = User::all();
        return response()->json($users);
    }

    public function show($id)
    {
        $authUser = request()->user();

        if ($authUser->id != $id && $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        $user = User::findOrFail($id);
        return response()->json($user);
    }

    public function update(Request $request, $id)
    {
        $authUser = request()->user();
        $user = User::findOrFail($id);

        if ($authUser->id != $id && $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé.'
            ], 403);
        }

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => ['required', 'email', Rule::unique('users')->ignore($user->id)],
            'contact' => 'nullable|string',
            'password' => 'nullable|min:6|confirmed',
            'role' => [Rule::requiredIf($authUser->role === 'admin'), 'in:admin,employe'],
        ]);

        if ($authUser->role !== 'admin') {
            unset($data['role']);
        }

        if (isset($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return response()->json([
            'message' => 'Utilisateur mis à jour avec succès',
            'user' => $user
        ]);
    }

    public function destroy($id)
    {
        $authUser = request()->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut supprimer des utilisateurs.'
            ], 403);
        }

        if ($authUser->id == $id) {
            return response()->json([
                'message' => 'Vous ne pouvez pas supprimer votre propre compte.'
            ], 403);
        }

        $user = User::findOrFail($id);
        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé avec succès']);
    }

    public function toggleStatut($id)
    {
        $authUser = request()->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut modifier le statut.'
            ], 403);
        }

        $user = User::findOrFail($id);
        $user->statut = !$user->statut;
        $user->save();

        return response()->json([
            'message' => $user->statut
                ? 'Utilisateur activé avec succès'
                : 'Utilisateur désactivé avec succès',
            'user' => $user
        ]);
    }
    
    // ========== NOTIFICATIONS ==========

    /**
     * Get user notifications.
     */
    public function getNotifications(Request $request)
    {
        $user = $request->user();
        
        // Retrieve notifications (both read and unread)
        // You can use limit or paginate
        $notifications = $user->notifications()->latest()->take(20)->get();
        
        // Format for frontend
        $formatted = $notifications->map(function ($notif) {
            return [
                'id' => $notif->id,
                'title' => $notif->data['title'] ?? 'Notification',
                'message' => $notif->data['message'] ?? '',
                'permissions' => $notif->data['permissions'] ?? [],
                'read' => !is_null($notif->read_at),
                'date' => $notif->created_at->toIso8601String(),
            ];
        });

        return response()->json([
            'notifications' => $formatted,
            'unread_count' => $user->unreadNotifications->count()
        ]);
    }

    /**
     * Mark a specific notification as read.
     */
    public function markNotificationAsRead(Request $request, $id)
    {
        $user = $request->user();
        $notification = $user->notifications()->where('id', $id)->first();

        if ($notification) {
            $notification->markAsRead();
        }

        return response()->json(['message' => 'Marqué comme lu']);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllNotificationsAsRead(Request $request)
    {
        $user = $request->user();
        $user->unreadNotifications->markAsRead();

        return response()->json(['message' => 'Toutes les notifications marquées comme lues']);
    }
}

