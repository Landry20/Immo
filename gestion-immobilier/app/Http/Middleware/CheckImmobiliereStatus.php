<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class CheckImmobiliereStatus
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        // System admins (null immo_id) have full access
        if (!$user || !$user->immobiliere_id) {
            return $next($request);
        }

        $immo = $user->immobiliere;

        if (!$immo || $immo->statut === 'blocké') {
            return response()->json([
                'message' => 'Votre accès a été suspendu. Veuillez contacter l\'administrateur du système.',
                'code' => 'ACCOUNT_BLOCKED'
            ], 403);
        }

        // Check for subscription expiration for non-sold sites
        if (!$immo->is_sold && $immo->expires_at && $immo->expires_at->isPast()) {
            return response()->json([
                'message' => 'Votre abonnement a expiré. Veuillez renouveler votre contrat.',
                'code' => 'SUBSCRIPTION_EXPIRED'
            ], 403);
        }

        return $next($request);
    }
}
