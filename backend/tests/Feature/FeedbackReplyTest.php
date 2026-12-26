<?php
namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class FeedbackReplyTest extends TestCase
{
    use RefreshDatabase;

    private string $key;

    protected function setUp(): void
    {
        parent::setUp();
        config(['vihara.admin_token' => $this->key = bin2hex(random_bytes(32))]);
    }

    public function test_a_receipt_only_reveals_its_own_reply_and_dates(): void
    {
        $payload = ['topic' => 'website', 'message' => 'Jadwal sulit dibaca.', 'name' => 'Tami'];
        $receipt = $this->postJson('/api/feedback', $payload)->assertCreated();
        $code    = $receipt->json('code');
        $this->assertMatchesRegularExpression('/^[A-F0-9]{6}(-[A-F0-9]{6}){3}$/', $code);
        $this->assertTrue($receipt->headers->hasCacheControlDirective('no-store'));
        $other = $this->postJson('/api/feedback', ['topic' => 'event', 'event_title' => 'Waisak', 'message' => 'Anonim'])->json('code');
        $entry = DB::table('feedback')->where('name', 'Tami')->first();
        $this->assertNotSame(str_replace('-', '', $code), $entry->receipt_hash);
        $this->postJson('/api/feedback/check', ['code' => $code])->assertOk()->assertJsonPath('reply', null);
        $reply = 'Jadwal baru kini tersedia.';

        $answer = $this->withToken($this->key)->postJson("/api/manage/feedback/{$entry->id}/reply", ['reply' => $reply])
            ->assertOk()->assertJsonPath('reply', $reply);
        $this->assertDatabaseHas('feedback', ['id' => $entry->id, 'reply' => $reply]);
        $this->getJson('/api/manage/feedback')->assertOk()->assertDontSee($code)->assertDontSee($entry->receipt_hash)
            ->assertJsonPath('items.1.reply', $reply);
        $this->getJson('/api/manage/feedback?pending=1&topic=event')->assertOk()->assertJsonPath('total', 1)
            ->assertJsonPath('items.0.event_title', 'Waisak');
        $this->getJson('/api/manage/feedback?pending=1')->assertJsonPath('total', 1);
        $this->withoutToken();
        $result = $this->postJson('/api/feedback/check', ['code' => strtolower(str_replace('-', '', $code))]);
        $result->assertOk()->assertExactJson(['created_at' => $entry->created_at, 'reply' => $reply, 'replied_at' => $answer->json('replied_at')]);
        $this->assertTrue($result->headers->hasCacheControlDirective('no-store'));
        $this->postJson('/api/feedback/check', ['code' => $other, 'id' => $entry->id])->assertOk()->assertJsonPath('reply', null);
        $this->getJson('/api/vihara')->assertDontSee($reply);
    }

    public function test_reply_requires_admin_authorization_and_invalid_requests_cannot_change_the_message(): void
    {
        $code = $this->postJson('/api/feedback', ['topic' => 'website', 'message' => 'Saran', 'reply' => 'Palsu'])->json('code');
        $id   = DB::table('feedback')->value('id');
        $path = "/api/manage/feedback/$id/reply";

        $this->postJson($path, ['reply' => 'Tanpa akses'])->assertUnauthorized();
        $this->withToken($code)->postJson($path, ['reply' => 'Bukan admin'])->assertUnauthorized();
        $this->withToken($this->key)->postJson($path, ['reply' => '  '])->assertUnprocessable()->assertJsonValidationErrors('reply');
        $this->postJson($path, ['reply' => str_repeat('a', 2001)])->assertUnprocessable()->assertJsonValidationErrors('reply');
        $this->assertDatabaseHas('feedback', ['id' => $id, 'reply' => null, 'replied_at' => null]);
    }

    public function test_second_reply_returns_409_and_cannot_overwrite_the_first(): void
    {
        $this->postJson('/api/feedback', ['topic' => 'website', 'message' => 'Saran']);
        $id   = DB::table('feedback')->value('id');
        $path = "/api/manage/feedback/$id/reply";
        $this->withToken($this->key)->postJson($path, ['reply' => 'Pertama'])->assertOk();

        $this->postJson($path, ['reply' => 'Kedua'])->assertConflict();
        $this->assertDatabaseHas('feedback', ['id' => $id, 'reply' => 'Pertama']);
    }

    public function test_old_messages_stay_readable_but_cannot_receive_replies_without_a_receipt(): void
    {
        $id = DB::table('feedback')->insertGetId(['topic' => 'website', 'message' => 'Arsip']);

        $this->withToken($this->key)->getJson('/api/manage/feedback')->assertOk()->assertJsonPath('items.0.message', 'Arsip')
            ->assertJsonPath('items.0.has_receipt', 0);
        $this->getJson('/api/manage/feedback?pending=1')->assertJsonPath('total', 0);
        $this->postJson("/api/manage/feedback/$id/reply", ['reply' => 'Halo'])->assertNotFound();
        $this->assertDatabaseHas('feedback', ['id' => $id, 'reply' => null]);
    }

    public function test_invalid_receipts_are_rejected_and_lookup_is_rate_limited(): void
    {
        $code = $this->postJson('/api/feedback', ['topic' => 'website', 'message' => 'Pribadi'])->json('code');
        $this->postJson("/api/feedback/check?code=$code")->assertUnprocessable();
        $this->postJson('/api/feedback/check', ['code' => '123'])->assertUnprocessable();
        for ($attempt = 0; $attempt < 8; $attempt++) {
            $this->postJson('/api/feedback/check', ['code' => str_repeat('B', 24)])->assertNotFound()->assertDontSee('Pribadi');
        }
        $this->postJson('/api/feedback/check', ['code' => $code])->assertTooManyRequests();
    }
}