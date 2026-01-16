<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Immobiliere;
use App\Models\User;
use App\Models\Ville;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use App\Mail\CredentialsEmail;

class SystemController extends Controller
{
    /**
     * Liste toutes les entreprises immobilières.
     */
    public function index()
    {
        $immobilieres = Immobiliere::withCount('users')
            ->with(['ville', 'commune'])
            ->with(['users' => function($query) {
                $query->where('role', 'admin')->limit(1);
            }])
            ->get();
        return response()->json($immobilieres);
    }

    /**
     * Crée une nouvelle entreprise immobilière.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nom' => 'required|string|max:255',
            'email' => 'required|email|unique:immobilieres,email',
            'contact' => 'nullable|string',
            'is_sold' => 'boolean',
            'expires_at' => 'nullable|date',
            'ville_id' => 'required|exists:villes,id',
            'commune_id' => 'nullable|exists:communes,id',
        ]);

        $immo = Immobiliere::create($request->all());

        return response()->json([
            'message' => 'Entreprise immobilière créée avec succès.',
            'data' => $immo
        ], 201);
    }

    /**
     * Met à jour une entreprise immobilière.
     */
    public function update(Request $request, $id)
    {
        $immo = Immobiliere::findOrFail($id);
        
        $request->validate([
            'nom' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:immobilieres,email,' . $id,
            'statut' => 'sometimes|in:actif,blocké',
            'is_sold' => 'sometimes|boolean',
            'expires_at' => 'sometimes|nullable|date',
            'ville_id' => 'sometimes|exists:villes,id',
            'commune_id' => 'nullable|exists:communes,id',
        ]);

        $immo->update($request->all());

        return response()->json([
            'message' => 'Entreprise mise à jour.',
            'data' => $immo
        ]);
    }

    /**
     * Crée un administrateur pour une entreprise donnée.
     */
    public function createAdmin(Request $request, $id)
    {
        $immo = Immobiliere::findOrFail($id);
        
        // Auto-generate name if not provided (User asked for "Just email", but model needs name)
        $name = $request->nom_complet ?: 'Administrateur ' . $immo->nom;
        
        // Auto-generate password
        $plainPassword = Str::random(10); // Stronger password

        $user = User::create([
            'nom_complet' => $name,
            'email' => $request->email,
            'password' => $plainPassword, // Mutator will hash it
            'role' => 'admin',
            'statut' => 1,
            'immobiliere_id' => $immo->id,
            'visible_password' => $plainPassword, // Legacy field, might be deprecated but keeping for consistency
        ]);

        // Send Well-Styled Admin Access Email
        try {
            Mail::to($user->email)->send(new \App\Mail\AdminAccessEmail(
                $user->email,
                $plainPassword,
                $immo->nom
            ));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Erreur envoi mail admin: " . $e->getMessage());
        }

        return response()->json([
            'message' => 'Administrateur créé et accès envoyés par email.',
            'data' => $user
        ], 201);
    }

    /**
     * Réinitialise le mot de passe d'un administrateur d'agence.
     */
    public function resetAdminPassword(Request $request, $id)
    {
        $user = User::where('id', $id)->where('role', 'admin')->firstOrFail();
        
        $plainPassword = Str::random(10);
        $user->password = $plainPassword;
        $user->visible_password = $plainPassword;
        $user->save();

        try {
            $companyName = $user->immobiliere ? $user->immobiliere->nom : 'System Core';
            // Use the new styled email for resets too
            Mail::to($user->email)->send(new \App\Mail\AdminAccessEmail(
                $user->email,
                $plainPassword,
                $companyName
            ));
        } catch (\Exception $e) {
            return response()->json(['message' => 'Réinitialisé mais erreur d\'envoi email.'], 500);
        }

        return response()->json([
            'message' => 'Mot de passe réinitialisé et envoyé par email.',
            'user' => $user
        ]);
    }

    // ... (keep getStats, getSystemAdmins, getLogs, etc. unchanged) ...

    /**
     * Delete the admin of an agency.
     */
    public function deleteAdmin($immoId)
    {
        $immo = Immobiliere::findOrFail($immoId);
        $admin = $immo->users()->where('role', 'admin')->first();

        if (!$admin) {
            return response()->json(['message' => 'Aucun administrateur trouvé pour cette agence.'], 404);
        }

        $admin->delete();

        return response()->json(['message' => 'Administrateur supprimé avec succès.']);
    }

    /**
     * Envoie un avertissement à l'agence.
     */
    public function sendWarning(Request $request, $id)
    {
        $immo = Immobiliere::findOrFail($id);
        
        try {
            // 1. Send Email to Agency Contact
            if ($immo->email) {
                Mail::to($immo->email)->send(new \App\Mail\WarningEmail($immo, $request->type));
            }

            // 2. Notify ALL Admins of this Agency (Email + In-App Notification)
            $admins = $immo->users()->where('role', 'admin')->get();
            foreach ($admins as $admin) {
                if ($admin->email) {
                    Mail::to($admin->email)->send(new \App\Mail\WarningEmail($immo, $request->type));
                }
                // Database Notification for In-App display
                $admin->notify(new \App\Notifications\AgencyWarningNotification($request->type));
            }

        } catch (\Exception $e) {
            return response()->json(['message' => 'Erreur lors de l\'envoi de l\'avertissement.', 'error' => $e->getMessage()], 500);
        }

        return response()->json(['message' => 'Avertissement envoyé (Email + Notification).']);
    }
}
