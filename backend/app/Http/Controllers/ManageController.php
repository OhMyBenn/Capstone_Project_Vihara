<?php

namespace App\Http\Controllers;

use App\Services\Content;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ManageController extends Controller
{
    public function __invoke(Request $request, Content $content): JsonResponse
    {
        return DB::transaction(function () use ($request, $content) {
            if ($request->isMethod('PUT')) {
                DB::table('profiles')->lockForUpdate()->first();
                $version = $this->version($content->read(false));
                abort_unless($version === $request->input('version'), 409,
                    'Konten telah diubah. Salin suntingan Anda lalu muat ulang halaman.');

                $input = $request->validate(['content' => 'required|array:profile,events,albums']);
                $content->replace($input['content']);
            }

            $data = $content->read(false);

            return response()->json([
                'version' => $this->version($data),
                'content' => $data,
                'published' => $content->published(),
            ])
                ->header('Cache-Control', 'private, no-store');
        });
    }

    private function version(array $data): string
    {
        return hash('sha256', json_encode($data, JSON_THROW_ON_ERROR));
    }
}
