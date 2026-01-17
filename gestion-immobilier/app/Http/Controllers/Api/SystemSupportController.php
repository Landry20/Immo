<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SystemSupportController extends Controller
{
    /**
     * Permet à n'importe qui (même non connecté) de signaler un bug au système (Black Agency).
     */
    public function reportIssue(Request $request)
    {
        $data = $request->validate([
            'email' => 'nullable|email',
            'contact' => 'nullable|string',
            'message' => 'required|string|max:5000',
            'type' => 'required|in:bug,connexion,autre'
        ]);

        $support = \App\Models\SystemSupport::create($data);

        return response()->json([
            'message' => 'Votre message a été transmis à l\'équipe technique de Black Agency. Nous l\'analyserons dans les plus brefs délais.',
            'data' => $support
        ], 201);
    }

    /**
     * Liste des requêtes de support pour le Super-Admin (SaaS).
     */
    public function index()
    {
        // Seul le super-admin peut voir ces messages (vérification à faire dans les routes)
        return response()->json(\App\Models\SystemSupport::latest()->get());
    }
}
