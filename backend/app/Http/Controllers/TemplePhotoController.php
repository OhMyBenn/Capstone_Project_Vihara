<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\File;

class TemplePhotoController extends Controller
{
    private const PATH = 'vihara/photo';

    public static function version(): ?string
    {
        $disk = Storage::disk('local');

        return $disk->exists(self::PATH) ? $disk->checksum(self::PATH) : null;
    }

    public function store(Request $request)
    {
        $request->validate([
            'photo' => ['required', File::image()->max('2mb'), 'mimetypes:image/jpeg,image/png,image/webp', 'dimensions:max_width=8192,max_height=8192'],
        ]);

        $stored = $request->file('photo')->storeAs('vihara', 'photo', 'local');
        abort_unless($stored, 500, 'Foto tidak dapat disimpan.');

        return response()->json(['photo' => self::version()]);
    }

    public function show()
    {
        $disk = Storage::disk('local');
        abort_unless($disk->exists(self::PATH), 404);

        return $disk->response(self::PATH, null, [
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'public, max-age=0, must-revalidate',
        ]);
    }
}
