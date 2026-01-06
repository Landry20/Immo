<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Message;
use App\Models\Logement;
use Illuminate\Support\Facades\Auth;

class MessageController extends Controller
{
    // --- CLIENT: Envoyer un message ---
    public function sendFromClient(Request $request)
    {
        $client = Auth::guard('sanctum')->user();
        
        // Vérifier que c'est bien un client
        if (!$client || !($client instanceof \App\Models\Client)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $data = $request->validate([
            'logement_id' => 'nullable|exists:logements,id',
            'message' => 'required|string|max:2000',
        ]);

        $message = Message::create([
            'client_id' => $client->id,
            'logement_id' => $data['logement_id'] ?? null,
            'message' => $data['message'],
            'sender_type' => 'client',
            'is_read' => false,
        ]);

        return response()->json([
            'message' => 'Message envoyé avec succès',
            'data' => $message->load('logement')
        ], 201);
    }

    // --- CLIENT: Récupérer ses messages ---
    public function getClientMessages()
    {
        $client = Auth::guard('sanctum')->user();
        
        if (!$client || !($client instanceof \App\Models\Client)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $messages = Message::where('client_id', $client->id)
            ->with(['logement', 'user'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($messages);
    }

    // --- ADMIN/EMPLOYE: Récupérer tous les messages ---
    public function getAllMessages(Request $request)
    {
        $user = Auth::guard('sanctum')->user();
        
        if (!$user || !($user instanceof \App\Models\User)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $query = Message::with(['client', 'logement', 'user']);

        // Filtrer par client si spécifié
        if ($request->has('client_id')) {
            $query->where('client_id', $request->client_id);
        }

        // Filtrer par logement si spécifié
        if ($request->has('logement_id')) {
            $query->where('logement_id', $request->logement_id);
        }

        // Filtrer les non lus
        if ($request->has('unread_only') && $request->unread_only) {
            $query->where('is_read', false);
        }

        $messages = $query->orderBy('created_at', 'desc')->get();

        return response()->json($messages);
    }

    // --- ADMIN/EMPLOYE: Répondre à un message ---
    public function replyFromAdmin(Request $request, $messageId)
    {
        $user = Auth::guard('sanctum')->user();
        
        if (!$user || !($user instanceof \App\Models\User)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $originalMessage = Message::findOrFail($messageId);

        $data = $request->validate([
            'content' => 'required|string|max:2000',
        ]);

        // Marquer le message original comme lu
        $originalMessage->update(['is_read' => true]);

        // Créer la réponse
        $reply = Message::create([
            'client_id' => $originalMessage->client_id,
            'user_id' => $user->id,
            'logement_id' => $originalMessage->logement_id,
            'message' => $data['message'],
            'sender_type' => $user->role === 'admin' ? 'admin' : 'employe',
            'is_read' => false,
        ]);

        return response()->json([
            'message' => 'Réponse envoyée avec succès',
            'data' => $reply->load(['client', 'logement'])
        ], 201);
    }

    // --- ADMIN/EMPLOYE: Marquer un message comme lu ---
    public function markAsRead($messageId)
    {
        $user = Auth::guard('sanctum')->user();
        
        if (!$user || !($user instanceof \App\Models\User)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $message = Message::findOrFail($messageId);
        $message->update(['is_read' => true]);

        return response()->json([
            'message' => 'Message marqué comme lu',
            'data' => $message
        ]);
    }

    // --- ADMIN/EMPLOYE: Marquer tous les messages d'un client comme lus ---
    public function markAllAsRead($clientId)
    {
        $user = Auth::guard('sanctum')->user();
        
        if (!$user || !($user instanceof \App\Models\User)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        Message::where('client_id', $clientId)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        return response()->json(['message' => 'Tous les messages ont été marqués comme lus']);
    }

    // --- Compter les messages non lus (pour admin/employe) ---
    public function getUnreadCount()
    {
        $user = Auth::guard('sanctum')->user();
        
        if (!$user || !($user instanceof \App\Models\User)) {
            return response()->json(['message' => 'Accès refusé'], 403);
        }

        $count = Message::where('is_read', false)
            ->where('sender_type', 'client')
            ->count();

        return response()->json(['unread_count' => $count]);
    }
}

