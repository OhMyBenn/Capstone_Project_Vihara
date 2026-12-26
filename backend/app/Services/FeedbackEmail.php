<?php

namespace App\Services;

use App\Jobs\SendFeedbackReply;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class FeedbackEmail
{
    public static function enabled(): bool
    {
        $url = config('vihara.frontend_url');

        return in_array(config('mail.default'), ['smtp', 'sendmail', 'ses', 'postmark', 'resend'], true)
            && is_string($url) && filter_var($url, FILTER_VALIDATE_URL)
            && in_array(parse_url($url, PHP_URL_SCHEME), app()->isProduction() ? ['https'] : ['http', 'https'], true)
            && ! preg_match('/[?#@]/', $url);
    }

    public static function notifyIfReady(int $id): void
    {
        // Either the reply or the email confirmation can arrive first.
        if (! DB::table('feedback')->where('id', $id)->whereNotNull('email_verified_at')
            ->whereNotNull('reply')->whereNull('reply_emailed_at')->exists()) {
            return;
        }

        try {
            SendFeedbackReply::dispatchSync($id);
        } catch (Throwable) {
            // Never lose a saved reply or expose SMTP errors to the visitor.
            try {
                SendFeedbackReply::dispatch($id)->onConnection('database')->delay(now()->addMinute());
            } catch (Throwable) {
                Log::error('Gagal mengantrekan email balasan.', ['feedback_id' => $id]);
            }
        }
    }
}