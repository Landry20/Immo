<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class WebStreamerController extends Controller
{
    public function getStatus()
    {
        $stream = DB::table('streams')->orderBy('created_at', 'desc')->first();

        if (!$stream) {
            return response()->json([
                'is_live' => false,
                'title' => 'Aucun flux en cours',
                'viewer_count' => 0,
                'stream_url' => null
            ]);
        }

        return response()->json($stream);
    }

    public function startStream(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'stream_url' => 'nullable|string',
        ]);

        $id = DB::table('streams')->insertGetId([
            'title' => $validated['title'],
            'stream_url' => $validated['stream_url'],
            'is_live' => true,
            'viewer_count' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['message' => 'Flux démarré', 'id' => $id]);
    }

    public function stopStream($id)
    {
        DB::table('streams')->where('id', $id)->update([
            'is_live' => false,
            'updated_at' => now(),
        ]);

        return response()->json(['message' => 'Flux arrêté']);
    }
}
