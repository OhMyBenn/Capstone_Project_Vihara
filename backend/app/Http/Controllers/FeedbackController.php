<?php

namespace App\Http\Controllers;

use App\Services\FeedbackEmail;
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

        $code = strtoupper(bin2hex(random_bytes(12)));

        // Keep the Long-lived read code separate from permission to add an email.
        $setup = FeedbackEmail::enabled() ? bin2hex(random_bytes(32)) : null;

        // Keep the original title even if the organizer later replaces the agenda.
        DB::table('feedback')->insert([
            'email_setup_hash' => $setup ? hash('sha256', $setup) : null,
            'receipt_hash' => hash('sha256', $code),
            'topic' => $fields['topic'],
            'event_slug' => $slug,
            'event_title' => $title,
            'name' => $fields['name'] ?? null,
            'created_at' => now(),
            'message' => $fields['message'],
        ]);

        return response()->json([
            'message' => 'Terima kasih. Masukan Anda sudah diterima.',
            'email_setup' => $setup,
            'code' => implode('-', str_split($code, 6)),
        ], 201)->header('Cache-control', 'private, no-store');
    }

    public function check(Request $request): JsonResponse
    {
        // Only accept the receipt in the body, never in the URL.
        $input = $request->post('code');
        $code = is_string($input) ? strtoupper(str_replace(['-', ' '], '', $input)) : '';
        if (! preg_match('/^[A-F0-9]{24}$/D', $code)) {
            throw ValidationException::withMessages(['code' => 'Masukkan kode pribadi lengkap dari bukti pengiriman.']);
        }

        $entry = DB::table('feedback')
            ->where('receipt_hash', hash('sha256', $code))
            ->first(['created_at', 'reply', 'replied_at']);
            
        abort_if($entry === null, 404, 'Kode tidak ditemukan. Periksa kembali kode Anda.');
        
        return response()->json($entry)->header('Cache-Control', 'private, no-store');
    }

    public function reply(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate(['reply' => 'required|string|max:2000'], [
            'reply.required' => 'Tuliskan balasan untuk pengunjung.',
            'reply.max' => 'Balasan maksimal 2.000 karakter.',
        ]);
        
        $answer = ['reply' => $validated['reply'], 'replied_at' => now()->toDateTimeString()];
        $entry = DB::table('feedback')->where('id', $id)->whereNotNull('receipt_hash');

        // Two managers can open the same message. Only the first reply is final.
        if (! (clone $entry)->whereNull('reply')->update($answer)) {
            abort_unless($entry->exists(), 404, 'Masukan tidak ditemukan atau tidak memiliki kode pribadi.');
            abort(409, 'Masukan ini sudah dibalas. Buka kembali kotak masuk untuk melihat balasannya.');
        }
        
        FeedbackEmail::notifyIfReady($id);
        
        return response()->json($answer)->header('Cache-Control', 'private, no-store');
    }

    public function index(Request $request): JsonResponse
    {
        $query = $request->validate([
            'topic' => 'sometimes|in:website,event',
            'pending' => 'sometimes|boolean',
            'page' => 'sometimes|integer|min:1|max:1000000',
        ]);
        
        $entries = DB::table('feedback')
            ->when(isset($query['topic']), fn ($rows) => $rows->where('topic', $query['topic']))
            ->when($query['pending'] ?? false, fn ($rows) => $rows->whereNotNull('receipt_hash')->whereNull('reply'))
            ->select(['id', 'topic', 'event_title', 'name', 'message', 'created_at', 'reply', 'replied_at'])
            ->selectRaw('receipt_hash IS NOT NULL AS has_receipt')
            ->orderByDesc('id')
            ->paginate(10);
            
        return response()->json([
            'items' => $entries->items(),
            'page' => $entries->currentPage(),
            'last_page' => $entries->lastPage(),
            'total' => $entries->total(),
        ])->header('Cache-Control', 'private, no-store');
    }
}