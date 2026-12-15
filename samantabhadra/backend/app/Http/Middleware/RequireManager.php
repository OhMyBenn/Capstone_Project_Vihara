<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class RequireManager
{
    public function handle(Request $request, Closure $next)
    {
        $key = (string) config('vihara.admin_token');
        abort_if(strlen($key) < 32, 403, 'Pengelolaan belum diaktifkan.');
        abort_unless(hash_equals($key, (string) $request->bearerToken()), 401, 'Kunci akses tidak cocok.');

        return $next($request);
    }
}
