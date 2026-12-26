<?php

namespace App\Jobs;

use App\Mail\FeedbackAnswered;
use App\Services\FeedbackEmail;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Throwable;

class SendFeedbackReply implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $backoff = 120;

    public function __construct(public int $feedbackId) {}

    public function handle(): void
    {
        DB::transaction(function (): void {
            $entry = DB::table('feedback')->where('id', $this->feedbackId)
                ->whereNotNull('email_verified_at')->whereNotNull('email_address')
                ->whereNotNull('reply')->whereNull('reply_emailed_at')
                ->lockForUpdate()->first(['email_address', 'message', 'reply']);
            if (! $entry) {
                return;
            }

            if (! FeedbackEmail::enabled()) {
                throw new RuntimeException('Layanan email tidak aktif.');
            }

            try {
                Mail::to(Crypt::decryptString($entry->email_address))
                    ->send(new FeedbackAnswered($entry->message, $entry->reply));
            } catch (Throwable) {
                throw new RuntimeException('Email balasan gagal dikirim.');
            }

            DB::table('feedback')->where('id', $this->feedbackId)->update([
                'reply_emailed_at' => now(), 'email_address' => null,
            ]);
        });
    }
}