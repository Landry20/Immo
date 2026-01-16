<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\PermissionGranted;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Mail\CredentialsEmail;

class PersonnelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Retourne tous les utilisateurs ayant le rôle 'employee'
        // On exclut les champs sensibles (sauf si admin explicitement demandé dans show)
        return User::where('role', 'employe')->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'contact' => 'nullable|string',
            'role' => 'required|in:admin,employe',
        ]);

        // Génération automatique du mot de passe
        $plainPassword = Str::random(8); // 8 caractères

        $user = User::create([
            'nom_complet' => $request->nom_complet,
            'email' => $request->email,
            'contact' => $request->contact,
            'password' => $plainPassword, 
            'visible_password' => $plainPassword,
            'role' => $request->role,
            'statut' => true,
            'permissions' => $request->role === 'admin' ? [] : ['/dashboard', '/profil'],
            'immobiliere_id' => $request->user()->immobiliere_id,
        ]);

        // Send Welcome Email
        try {
            $companyName = $user->immobiliere ? $user->immobiliere->nom : 'Notre Agence';
            Mail::to($user->email)->send(new CredentialsEmail(
                $user->nom_complet,
                $user->email,
                $plainPassword,
                $companyName,
                'new_account'
            ));
        } catch (\Exception $e) {
            Log::error("Erreur envoi mail bienvenue: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Personnel créé avec succès. Un email avec les accès a été envoyé.',
            'user' => $user
        ], 201);
    }

    /**
     * Reset password and send email
     */
    public function resetPassword(Request $request, $id)
    {
        $user = User::findOrFail($id);
        
        // Seul l'admin de l'agence ou le super-admin peut réinitialiser
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Non autorisé'], 403);
        }

        $plainPassword = Str::random(8);
        $user->password = $plainPassword;
        $user->visible_password = $plainPassword;
        $user->save();

        try {
            $companyName = $user->immobiliere ? $user->immobiliere->nom : 'System Core';
            Mail::to($user->email)->send(new CredentialsEmail(
                $user->nom_complet,
                $user->email,
                $plainPassword,
                $companyName,
                'password_reset'
            ));
        } catch (\Exception $e) {
            Log::error("Erreur envoi mail reset: " . $e->getMessage());
            return response()->json(['message' => 'Mot de passe réinitialisé mais erreur d\'envoi d\'email.'], 500);
        }

        return response()->json([
            'message' => 'Mot de passe réinitialisé et envoyé par email.',
            'user' => $user
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $user = User::findOrFail($id);

        $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $id,
            'contact' => 'nullable|string',
            'role' => 'required|in:admin,employe',
        ]);

        $user->update([
            'nom_complet' => $request->nom_complet,
            'email' => $request->email,
            'contact' => $request->contact,
            'role' => $request->role,
            // Permissions are updated separately or reset if role changes to admin?
            // For now let's keep permissions as is unless role changes to admin (force empty)
            'permissions' => $request->role === 'admin' ? [] : $user->permissions,
        ]);

        return response()->json([
            'message' => 'Personnel mis à jour avec succès.',
            'user' => $user
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        // Seul l'admin devrait pouvoir voir le mot de passe visible
        $user = User::findOrFail($id);
        
        // On retourne l'utilisateur avec visible_password explicitement
        return response()->json($user->makeVisible(['visible_password']));
    }

    /**
     * Update the permissions for the specified resource.
     */
    public function updatePermissions(Request $request, string $id)
    {
        $request->validate([
            'permissions' => 'required|array',
        ]);

        $user = User::findOrFail($id);
        $user->permissions = $request->permissions;
        $user->save();

        try {
            // Envoyer la notification
            $user->notify(new PermissionGranted($request->permissions));
        } catch (\Exception $e) {
            Log::error("Erreur notification permissions: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Permissions mises à jour avec succès.',
            'user' => $user
        ]);
    }
}
