<?php

namespace Tests\Feature;

use App\Services\Content;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ViharaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(now()->setDate(2026, 12, 13));
        $this->seed();
    }

    public function test_public_content_includes_meaning_and_preparations(): void
    {
        $this->getJson('/api/vihara')->assertOk()->assertJsonCount(5, 'events')
            ->assertJsonPath('events.1.slug', 'imlek-2027')
            ->assertJsonPath('events.1.sample', true)
            ->assertJsonCount(4, 'events.1.preparations')
            ->assertJsonStructure(['events' => [['meaning', 'activities', 'observance']]])
            ->assertJsonPath('profile.established', '16 April 2004')
            ->assertJsonPath('profile.address', 'Palembang, Sumatera Selatan')
            ->assertSee('Suhu Jayabhumi')
            ->assertSee('Johan Winarta');
    }

    public function test_rolling_year_includes_boundaries_and_excludes_future(): void
    {
        foreach (['2026-12-14', '2026-12-13', '2025-12-13', '2025-12-12'] as $date) {
            $row = (array) DB::table('albums')->first();
            DB::table('albums')->insert([...$row, 'date' => $date, 'slug' => $date]);
        }
        $this->getJson('/api/vihara')->assertOk()->assertJsonCount(8, 'albums')
            ->assertJsonPath('albums.0.date', '2026-12-13')->assertJsonPath('albums.7.date', '2025-12-13');
        $this->assertCount(10, app(Content::class)->read(false)['albums']);
    }

    public function test_only_authorized_admin_can_edit_and_stale_updates_fail(): void
    {
        config(['vihara.admin_token' => null]);
        $this->getJson('/api/manage')->assertForbidden();
        config(['vihara.admin_token' => $token = bin2hex(random_bytes(24))]);
        $this->getJson('/api/manage')->assertUnauthorized();
        $this->putJson('/api/manage', [])->assertUnauthorized();
        $this->withToken($token);
        $payload = $this->getJson('/api/manage')->assertOk()->json();
        $payload['content']['profile']['history'] = 'Riwayat uji';
        $payload['content']['profile']['subtitle'] = 'Selamat datang di Palembang';
        $payload['content']['albums'][0]['drive_folder'] = 'test_public_folder';
        $this->putJson('/api/manage', $payload)->assertOk()
            ->assertJsonPath('published.profile.subtitle', 'Selamat datang di Palembang')
            ->assertJsonPath('published.events.0.phase', 'Cap Go');
        $this->putJson('/api/manage', $payload)->assertConflict();
        $this->getJson('/api/vihara')->assertJsonPath('profile.history', 'Riwayat uji')
            ->assertJsonPath('profile.subtitle', 'Selamat datang di Palembang')
            ->assertJsonPath('albums.0.drive_folder', 'test_public_folder');
    }

    public function test_invalid_input_leaves_content_unchanged(): void
    {
        config(['vihara.admin_token' => $token = bin2hex(random_bytes(24))]);
        $this->withToken($token);
        $payload = $this->getJson('/api/manage')->json();
        $payload['content']['profile']['established'] = '2001';
        $payload['content']['profile']['subtitle'] = str_repeat('a', 256);
        $payload['content']['events'][1]['date'] = '2027-02-30';
        $payload['content']['albums'][0]['drive_folder'] = 'bad?id';
        $this->putJson('/api/manage', $payload)->assertUnprocessable()->assertJsonValidationErrors(['profile.subtitle']);
        $this->getJson('/api/vihara')->assertJsonPath('profile.established', '16 April 2004');
    }

    public function test_cue_it_and_cap_go_include_leap_month_and_roll_over(): void
    {
        $event = $this->getJson('/api/vihara')->assertOk()->json('events.0');
        $this->assertSame('uposatha', $event['slug']);
        $this->assertSame('2026-12-23', $event['date']);
        $dates = array_column($event['dates'], 'phase', 'date');
        $this->assertSame('Cue It', $dates['2025-07-25']);
        $this->assertSame('Cue It', $dates['2027-02-06']);
        $this->assertSame('Cap Go', $dates['2027-02-20']);
        $this->travelTo(now()->setDate(2026, 12, 24));
        $this->getJson('/api/vihara')->assertJsonPath('events.0.date', '2027-01-08');
    }

    public function test_import_export_round_trip(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'vihara');
        try {
            $this->artisan('vihara:export', ['file' => $file])->assertSuccessful();
            $this->artisan('vihara:import', ['file' => $file, '--force' => true])->assertSuccessful();
            $this->assertDatabaseCount('celebrations', 5);
        } finally {
            unlink($file);
        }
    }
}
