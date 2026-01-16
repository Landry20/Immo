<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Client;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use App\Notifications\PasswordResetRequest;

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
            'password' => 'required',
            'login_type' => 'required|in:agency,system'
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Identifiants incorrects.'],
            ]);
        }

        // Cross-validation : System vs Agency
        if ($request->login_type === 'system' && $user->immobiliere_id !== null) {
            return response()->json([
                'message' => 'Accès refusé : Ce compte appartient à une agence et ne peut pas accéder au Core Système.'
            ], 403);
        }

        if ($request->login_type === 'agency' && $user->immobiliere_id === null) {
            return response()->json([
                'message' => 'Accès refusé : Ce compte est un administrateur plateforme et doit se connecter via /system/login.'
            ], 403);
        }

        $user->load('immobiliere');

        // Check if company is blocked for agency login
        if ($request->login_type === 'agency' && $user->immobiliere && $user->immobiliere->statut === 'blocké') {
            return response()->json([
                'message' => 'LICENSE_EXPIRED_OR_BLOCKED',
                'details' => 'Votre entreprise est actuellement suspendue. Veuillez contacter l\'administration.'
            ], 403);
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

        $data['immobiliere_id'] = $authUser->immobiliere_id;
        $data['visible_password'] = $request->password;
        $data['password'] = Hash::make($request->password);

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

        return response()->json([
            'message' => 'Déconnexion réussie'
        ]);
    }

    /**
     * Demande de réinitialisation de mot de passe (Hiérarchique)
     */
    public function requestPasswordReset(Request $request)
    {
        $request->validate(['email' => 'required|email']);
        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        // 1. Si c'est un employé -> Notifier l'admin de son agence
        if ($user->role === 'employe' && $user->immobiliere_id) {
            $admin = User::where('immobiliere_id', $user->immobiliere_id)
                         ->where('role', 'admin')
                         ->first();
            
            if ($admin) {
                $admin->notify(new PasswordResetRequest($user));
                return response()->json(['message' => 'Votre administrateur d\'agence a été notifié de votre demande.']);
            }
        }

        // 2. Si c'est un admin d'agence -> Notifier le Super-Admin du système
        if ($user->role === 'admin' && $user->immobiliere_id !== null) {
            $superAdmin = User::whereNull('immobiliere_id')->where('role', 'admin')->first();
            
            if ($superAdmin) {
                $superAdmin->notify(new PasswordResetRequest($user));
                return response()->json(['message' => 'L\'administration système a été notifiée de votre demande.']);
            }
        }

        // 3. Cas particulier ou Super-admin
        return response()->json(['message' => 'Veuillez contacter directement l\'administration pour réinitialiser vos accès.'], 403);
    }
}
