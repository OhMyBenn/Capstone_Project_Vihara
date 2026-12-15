<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class FeedbackController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $fields = $request->validate([
            'topic' => 'required|string|in:website,event',
            'event_slug' => 'prohibited_unless:topic,event|nullable|string|max:100',
            'event_title' => 'prohibited_unless:topic,event|nullable|string|max:255',
            'name' => 'nullable|string|max:80',
            'message' => 'required|string|max:2000',
        ], [
            'topic.*' => 'Pilih topik website atau acara.',
            'message.required' => 'Tuliskan kritik atau saran Anda.',
            'message.max' => 'Pesan maksimal 2.000 karakter.',
            'name.max' => 'Nama maksimal 80 karakter.',
            'event_title.max' => 'Nama acara maksimal 255 karakter.',
        ]);

        $slug = $fields['event_slug'] ?? null;
        $title = null;
        if ($fields['topic'] === 'event') {
            $title = $slug !== null
                ? DB::table('celebrations')->where('slug', $slug)->value('title')
                : ($fields['event_title'] ?? null);
            if ($title === null) {
                throw ValidationException::withMessages([
                    'event_slug' => 'Pilih acara yang tersedia atau tulis nama acara lainnya.',
                ]);
            }
        }

        // Keep the original title even if the organizer later replaces the agenda.
        DB::table('feedback')->insert([
            'topic' => $fields['topic'],
            'event_slug' => $slug,
            'event_title' => $title,
            'name' => $fields['name'] ?? null,
            'created_at' => now(),
            'message' => $fields['message'],
        ]);

        return response()->json(['message' => 'Terima kasih. Masukan Anda sudah diterima.'], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $query = $request->validate([
            'topic' => 'sometimes|in:website,event',
            'page' => 'sometimes|integer|min:1|max:1000000',
        ]);

        $entries = DB::table('feedback')
            ->when(isset($query['topic']), fn ($rows) => $rows->where('topic', $query['topic']))
            ->orderByDesc('id')
            ->paginate(10, ['id', 'topic', 'event_title', 'name', 'message', 'created_at']);

        return response()->json([
            'items' => $entries->items(),
            'page' => $entries->currentPage(),
            'last_page' => $entries->lastPage(),
            'total' => $entries->total(),
        ])->header('Cache-Control', 'private, no-store');
    }
}
