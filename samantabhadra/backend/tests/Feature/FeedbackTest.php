<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class FeedbackTest extends TestCase
{
    use RefreshDatabase;

    public function test_anonymous_website_message_is_private_and_requires_an_admin_to_read(): void
    {
        config(['vihara.admin_token' => $key = bin2hex(random_bytes(32))]);
        $message = 'Jadwal di ponsel sangat membantu.';
        $this->postJson('/api/feedback', ['topic' => 'website', 'message' => $message])
            ->assertCreated()->assertDontSee($message);
        $this->assertDatabaseHas('feedback', ['message' => $message, 'name' => null, 'event_title' => null]);
        $this->getJson('/api/vihara')->assertDontSee($message);
        $this->getJson('/api/manage/feedback')->assertUnauthorized();
        $this->withToken('wrong')->getJson('/api/manage/feedback')->assertUnauthorized();
        $this->withToken($key)->getJson('/api/manage/feedback')
            ->assertOk()->assertJsonPath('items.0.message', $message)->assertJsonPath('total', 1);
    }

    public function test_feedback_retains_original_event_title_and_can_be_filtered_by_topic(): void
    {
        $this->seed();
        config(['vihara.admin_token' => $key = bin2hex(random_bytes(32))]);
        $this->postJson('/api/feedback', [
            'topic' => 'event', 'event_slug' => 'imlek-2027', 'event_title' => 'Diabaikan',
            'name' => 'Nina', 'message' => 'Tambah tempat duduk.',
        ])->assertCreated();
        DB::table('celebrations')->where('slug', 'imlek-2027')->delete();
        $this->postJson('/api/feedback', [
            'topic' => 'event', 'event_title' => 'Bakti sosial', 'message' => 'Terima kasih!',
        ])->assertCreated();
        $this->postJson('/api/feedback', ['topic' => 'website', 'message' => 'Teks terlalu kecil.'])->assertCreated();
        $this->withToken($key)->getJson('/api/manage/feedback?topic=event')
            ->assertOk()->assertJsonPath('total', 2)->assertJsonPath('items.0.event_title', 'Bakti sosial')
            ->assertJsonPath('items.1.event_title', 'Tahun Baru Imlek')->assertJsonPath('items.1.name', 'Nina');
    }

    public function test_invalid_feedback_returns_422_without_storing_any_messages(): void
    {
        $this->postJson('/api/feedback', ['topic' => 'other', 'message' => '  '])
            ->assertUnprocessable()->assertJsonValidationErrors(['topic', 'message']);
        $this->postJson('/api/feedback', ['topic' => 'event', 'message' => 'Halo'])
            ->assertUnprocessable()->assertJsonValidationErrors('event_slug');
        $this->postJson('/api/feedback', ['topic' => 'event', 'event_slug' => 'unknown', 'message' => 'Halo'])
            ->assertUnprocessable()->assertJsonValidationErrors('event_slug');
        $this->postJson('/api/feedback', ['topic' => 'website', 'event_title' => 'Acara', 'message' => str_repeat('x', 2001), 'name' => str_repeat('n', 81)])
            ->assertUnprocessable()->assertJsonValidationErrors(['event_title', 'message', 'name']);
        $this->assertDatabaseCount('feedback', 0);
    }

    public function test_sixth_submission_in_one_minute_returns_429(): void
    {
        $message = ['topic' => 'website', 'message' => 'Saran pengunjung'];
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/feedback', $message)->assertCreated();
        }
        $this->postJson('/api/feedback', $message)->assertTooManyRequests();
        $this->assertDatabaseCount('feedback', 5);
    }
}
