<?php

namespace App\Http\Controllers;

use App\Mail\VerifyFeedbackEmail;
use App\Services\FeedbackEmail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Validator;
use Throwable;

class FeedbackEmailController extends Controller
{
    public function requestVerification(Request $request): JsonResponse
    {
        abort_unless(FeedbackEmail::enabled(), 503, 'Layanan email belum aktif. Simpan kode pribadi Anda.');
        $fields = Validator::make($request->post(), [
            'setup' => ['required', 'string', 'regex:/^[a-f0-9]{64}$/D'],
            'email' => 'required|string|max:254|email:rfc',
        ], [
            'email.*' => 'Masukkan alamat email yang valid.',
            'setup.*' => 'Sesi pengiriman tidak valid. Gunakan kode pribadi Anda.',
        ])->validate();

        $email = $fields['email'];
        $hash = hash('sha256', $fields['setup']);
        $entry = DB::table('feedback')->where('email_setup_hash', $hash)
            ->whereNull('email_verified_at')->where('created_at', '>', now()->subHour());
        abort_unless($entry->exists(), 410, 'Sesi email sudah berakhir atau alamat sudah diverifikasi. Gunakan kode pribadi Anda.');

        foreach (['setup:'.$hash, 'address:'.hash('sha256', strtolower($email))] as $key) {
            $key = 'verify-feedback:'.$key;
            abort_if(RateLimiter::tooManyAttempts($key, 3), 429, 'Batas permintaan email tercapai.');
            RateLimiter::hit($key, 3600);
        }

        $sent = DB::transaction(function () use ($entry, $email): bool {
            $item = $entry->lockForUpdate()->first(['id']);
            abort_unless($item, 410, 'Alamat sudah diverifikasi atau sesi sudah berakhir.');
            $token = bin2hex(random_bytes(32));
            $link = rtrim(config('vihara.frontend_url'), '/').'/#verifikasi-email='.$token;
            try {
                Mail::to($email)->send(new VerifyFeedbackEmail($link));
            } catch (Throwable) {
                // Keep the previous verification link valid if a resend fails.
                return false;
            }

            DB::table('feedback')->where('id', $item->id)->update([
                'email_address' => Crypt::encryptString($email),
                'email_verification_hash' => hash('sha256', $token),
                'email_verify_until' => now()->addMinutes(30),
            ]);

            return true;
        });

        abort_unless($sent, 503, 'Email belum dapat dikirim. Coba lagi nanti atau gunakan kode pribadi Anda.');

        return response()->json(['message' => 'Periksa kotak masuk atau folder spam Anda.'])
            ->header('Cache-Control', 'private, no-store');
    }

    public function verify(Request $request): JsonResponse
    {
        $token = $request->post('token');
        $invalid = 'Tautan sudah digunakan, kedaluwarsa, atau tidak valid.';
        abort_unless(is_string($token) && preg_match('/^[a-f0-9]{64}$/D', $token), 410, $invalid);

        $id = DB::transaction(function () use ($token, $invalid): int {
            $entry = DB::table('feedback')->where('email_verification_hash', hash('sha256', $token))
                ->whereNull('email_verified_at')->where('email_verify_until', '>', now())
                ->lockForUpdate()->first(['id']);

            abort_unless($entry, 410, $invalid);
            DB::table('feedback')->where('id', $entry->id)->update([
                'email_verified_at' => now(),
                'email_setup_hash' => null,
                'email_verification_hash' => null,
                'email_verify_until' => null,
            ]);

            return $entry->id;
        });

        FeedbackEmail::notifyIfReady($id);

        return response()->json(['message' => 'Email berhasil diverifikasi.'])
            ->header('Cache-Control', 'private, no-store');
    }
}