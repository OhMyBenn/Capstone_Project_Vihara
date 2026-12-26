<?php
namespace Tests\Feature;

use App\Jobs\SendFeedbackReply;
use App\Mail\FeedbackAnswered;
use App\Mail\VerifyFeedbackEmail;
use Illuminate\Contracts\Mail\Mailer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class FeedbackEmailTest extends TestCase
{
    use RefreshDatabase;

    private string $key;

    protected function setUp(): void
    {
        parent::setUp();
        config(['mail.default' => 'smtp', 'vihara.frontend_url' => 'https://vihara.example.org',
            'vihara.admin_token'   => $this->key = bin2hex(random_bytes(32))]);
        Mail::fake();
    }

    private function receipt(): array
    {
        return $this->postJson('/api/feedback', [
            'topic' => 'website', 'message' => 'Pesan pribadi <b>uji</b>',
        ])->assertCreated()->json();
    }

    private function requestLink(array $receipt, string $email = 'tamu@example.org'): string
    {
        $this->postJson('/api/feedback/email', ['setup' => $receipt['email_setup'], 'email' => $email])
            ->assertOk()->assertDontSee($email);
        $mail = Mail::sent(VerifyFeedbackEmail::class)->last();
        $this->assertTrue($mail->hasTo($email));
        $this->assertStringStartsWith('https://vihara.example.org/#verifikasi-email=', $mail->link);
        $mail->assertDontSeeInHtml('Pesan pribadi')->assertDontSeeInHtml($receipt['code'])->assertSeeInHtml($mail->link);

        return explode('=', $mail->link, 2)[1];
    }

    private function answer(int $id): void
    {
        $this->withToken($this->key)->postJson("/api/manage/feedback/{$id}/reply", [
            'reply' => 'Jawaban pengurus <script>uji</script>',
        ])->assertOk();
        $this->withoutToken();
    }

    public function test_verified_recipient_receives_one_private_reply_and_email_is_removed(): void
    {
        $receipt = $this->receipt();
        $token   = $this->requestLink($receipt);
        $row     = DB::table('feedback')->first();
        $this->assertNotSame('tamu@example.org', $row->email_address);
        $this->assertNotSame($token, $row->email_verification_hash);
        $this->postJson('/api/feedback/email/verify', ['token' => $token])->assertOk();
        Mail::assertNotSent(FeedbackAnswered::class);
        $this->postJson('/api/feedback/email/verify', ['token' => $token])->assertGone();
        $this->postJson('/api/feedback/email', ['setup' => $receipt['email_setup'], 'email' => 'other@example.org'])->assertGone();
        $this->withToken($this->key)->getJson('/api/manage/feedback')->assertOk()
            ->assertJsonMissingPath('items.0.email_address')->assertDontSee($row->email_setup_hash)->assertDontSee($token);

        $this->answer($row->id);
        SendFeedbackReply::dispatchSync($row->id);

        Mail::assertSent(FeedbackAnswered::class, 1);
        $mail = Mail::sent(FeedbackAnswered::class)->first();
        $this->assertTrue($mail->hasTo('tamu@example.org'));
        $mail->assertSeeInHtml('Pesan pribadi')->assertSeeInHtml('Jawaban pengurus')
            ->assertDontSeeInHtml('<script>uji</script>', false)->assertDontSeeInHtml('<b>uji</b>', false);
        $this->assertDatabaseHas('feedback', ['id' => $row->id, 'email_address' => null, 'email_verification_hash' => null]);
        $this->assertNotNull(DB::table('feedback')->value('reply_emailed_at'));
        $this->postJson('/api/feedback/check', ['code' => $receipt['code']])->assertOk()
            ->assertJsonMissingPath('email_address')->assertJsonPath('reply', 'Jawaban pengurus <script>uji</script>');
    }

    public function test_reply_waits_for_confirmation_and_only_the_latest_link_is_valid(): void
    {
        $receipt = $this->receipt();
        $first   = $this->requestLink($receipt);
        $second  = $this->requestLink($receipt, 'baru@example.org');
        $this->answer(DB::table('feedback')->value('id'));
        $this->postJson('/api/feedback/email/verify', ['token' => $first])->assertGone();
        Mail::assertNotSent(FeedbackAnswered::class);

        $this->postJson('/api/feedback/email/verify', ['token' => $second])->assertOk();

        Mail::assertSent(FeedbackAnswered::class, fn($mail) => $mail->hasTo('baru@example.org'));
        Mail::assertSent(FeedbackAnswered::class, 1);
    }

    public function test_skipping_email_keeps_receipt_access_and_does_not_send_mail(): void
    {
        $receipt = $this->receipt();
        $this->answer(DB::table('feedback')->value('id'));

        $this->postJson('/api/feedback/check', ['code' => $receipt['code']])->assertOk()->assertJsonPath('reply', 'Jawaban pengurus <script>uji</script>');
        Mail::assertNothingSent();
    }

    public function test_invalid_email_and_read_only_code_cannot_enroll_and_secrets_in_query_are_rejected(): void
    {
        $receipt = $this->receipt();
        $payload = ['email' => 'tamu@example.org', 'setup' => $receipt['email_setup']];
        $this->postJson('/api/feedback/email', ['email' => 'invalid'] + $payload)->assertUnprocessable();
        $this->postJson('/api/feedback/email', ['setup' => $receipt['code']] + $payload)->assertUnprocessable();
        $this->postJson('/api/feedback/email', ['setup' => str_repeat('0', 64)] + $payload)->assertGone();
        $this->postJson('/api/feedback/email?' . http_build_query($payload))->assertUnprocessable();
        $this->postJson('/api/feedback/email/verify', ['token' => $receipt['email_setup']])->assertGone();
        Mail::assertNothingSent();
    }

    public function test_expired_verification_or_setup_cannot_unlock_email_delivery(): void
    {
        $receipt = $this->receipt();
        $token   = $this->requestLink($receipt);
        $this->travel(31)->minutes();
        $this->postJson('/api/feedback/email/verify', ['token' => $token])->assertGone();
        $this->travel(30)->minutes();
        $this->postJson('/api/feedback/email', ['setup' => $receipt['email_setup'], 'email' => 'tamu@example.org'])->assertGone();
        $this->answer(DB::table('feedback')->value('id'));
        Mail::assertNotSent(FeedbackAnswered::class);
    }

    public function test_too_many_verification_emails_to_same_address_return_429(): void
    {
        $receipt = $this->receipt();
        for ($i = 0; $i < 3; $i++) {
            $this->requestLink($receipt);
        }
        $next = $this->receipt();
        $this->postJson('/api/feedback/email', ['setup' => $next['email_setup'], 'email' => 'TAMU@example.org'])->assertTooManyRequests();
        Mail::assertSent(VerifyFeedbackEmail::class, 3);
    }

    public function test_inactive_mailer_cannot_collect_email_or_write_private_messages_to_log(): void
    {
        config(['mail.default' => 'log']);
        $this->assertNull($this->receipt()['email_setup']);
        $this->postJson('/api/feedback/email', ['email' => 'tamu@example.org'])->assertServiceUnavailable();
        Mail::assertNothingSent();
    }

    public function test_transport_failure_keeps_the_reply_and_schedules_retry_by_id_only(): void
    {
        $receipt = $this->receipt();
        $token   = $this->requestLink($receipt);
        $id      = DB::table('feedback')->value('id');
        $this->postJson('/api/feedback/email/verify', ['token' => $token])->assertOk();
        config(['mail.default' => 'log']);

        $this->answer($id);

        $this->assertDatabaseHas('feedback', ['id' => $id, 'reply_emailed_at' => null, 'reply' => 'Jawaban pengurus <script>uji</script>']);
        $this->assertDatabaseCount('jobs', 1);
        $this->assertStringNotContainsString('tamu@example.org', DB::table('jobs')->value('payload'));
        config(['mail.default' => 'smtp']);
        SendFeedbackReply::dispatchSync($id);
        Mail::assertSent(FeedbackAnswered::class, 1);
    }

    public function test_failed_resend_returns_503_and_preserves_the_previous_link(): void
    {
        $receipt  = $this->receipt();
        $token    = $this->requestLink($receipt);
        $original = Mail::getFacadeRoot();
        $broken   = \Mockery::mock(Mailer::class);
        $broken->shouldReceive('to')->once()->andThrow(new \RuntimeException('Transport unavailable'));
        Mail::swap($broken);

        $this->postJson('/api/feedback/email', ['setup' => $receipt['email_setup'], 'email' => 'other@example.org'])
            ->assertServiceUnavailable()->assertDontSee('Transport unavailable');

        Mail::swap($original);
        $this->postJson('/api/feedback/email/verify', ['token' => $token])->assertOk();
        $this->answer(DB::table('feedback')->value('id'));
        Mail::assertSent(FeedbackAnswered::class, fn($mail) => $mail->hasTo('tamu@example.org'));
    }

    public function test_hourly_cleanup_removes_expired_addresses_but_preserves_verified_ones(): void
    {
        $this->requestLink($this->receipt());
        $token = $this->requestLink($this->receipt(), 'kedua@example.org');
        $this->postJson('/api/feedback/email/verify', ['token' => $token])->assertOk();
        $this->travel(61)->minutes();

        $this->artisan('schedule:test', ['--name' => 'hapus-verifikasi-masukan-kedaluwarsa', '--no-interaction' => true])->assertSuccessful();

        $this->assertDatabaseHas('feedback', ['email_verified_at' => null, 'email_address' => null, 'email_verification_hash' => null, 'email_setup_hash' => null]);
        $this->assertNotNull(DB::table('feedback')->whereNotNull('email_verified_at')->value('email_address'));
    }
}