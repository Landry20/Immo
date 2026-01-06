<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Client;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

/**
 * Contrôleur gérant l'authentification des clients et des utilisateurs (Admin/Employé).
 */
class AuthController extends Controller
{
    /**
     * Inscription d'un nouveau client.
     * Valide les données, hache le mot de passe et génère un token Sanctum.
     */
    public function registerClient(Request $request)
    {
        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|email|unique:clients,email',
            'contact' => 'required|unique:clients,contact',
            'password' => 'required|min:6|confirmed',
        ]);

        $data['password'] = Hash::make($data['password']);

        $client = Client::create($data);

        $token = $client->createToken('client-token')->plainTextToken;

        return response()->json([
            'message' => 'Client créé avec succès',
            'client' => $client,
            'token' => $token
        ], 201);
    }

    /**
     * Connexion d'un client existant.
     * Vérifie les identifiants et retourne un token de session.
     */
    public function loginClient(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        $client = Client::where('email', $request->email)->first();

        if (!$client || !Hash::check($request->password, $client->password)) {
            throw ValidationException::withMessages([
                'email' => ['Identifiants incorrects.'],
            ]);
        }

        $token = $client->createToken('client-token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie',
            'client' => $client,
            'token' => $token
        ]);
    }

    /**
     * Connexion d'un utilisateur système (Administrateur ou Employé).
     */
    public function loginUser(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required'
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Identifiants incorrects.'],
            ]);
        }

        $token = $user->createToken('user-token')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie',
            'user' => $user,
            'token' => $token
        ]);
    }

    /**
     * Ajout d'un nouvel utilisateur système (uniquement par un Admin).
     */
    public function registerUser(Request $request)
    {
        $authUser = $request->user();

        if (!$authUser || $authUser->role !== 'admin') {
            return response()->json([
                'message' => 'Accès refusé : seul un administrateur peut ajouter des utilisateurs.'
            ], 403);
        }

        $data = $request->validate([
            'nom_complet' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'contact' => 'nullable|string',
            'password' => 'required|min:6|confirmed',
            'role' => 'required|in:admin,employe',
        ]);

        $data['password'] = Hash::make($data['password']);

        $user = User::create($data);

        return response()->json([
            'message' => 'Utilisateur ajouté avec succès',
            'user' => $user
        ], 201);
    }

    /**
     * Déconnexion de l'utilisateur actuel (révocation du token).
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Déconnexion réussie']);
    }
}
