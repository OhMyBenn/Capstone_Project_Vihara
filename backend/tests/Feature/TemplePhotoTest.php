<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TemplePhotoTest extends TestCase
{
    use RefreshDatabase;

    public function test_photo_requires_authorization_and_valid_image_and_preserves_original_file(): void
    {
        Storage::fake('local');
        $this->seed();
        config(['vihara.admin_token' => $token = bin2hex(random_bytes(24))]);
        $this->postJson('/api/manage/photo')->assertUnauthorized();
        $this->get('/api/vihara/photo')->assertNotFound();
        $this->withToken($token);
        $this->postJson('/api/manage/photo', [
            'photo' => UploadedFile::fake()->createWithContent('test.jpg', 'not an image'),
        ])->assertUnprocessable();

        $original = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=');
        $photo = UploadedFile::fake()->createWithContent('temple.png', $original);
        $hash = $this->postJson('/api/manage/photo', ['photo' => $photo])->assertOk()->json('photo');
        $this->assertNotEmpty($hash);
        $this->getJson('/api/vihara')->assertJsonPath('photo', $hash);
        $this->assertEquals($original, $this->get('/api/vihara/photo')->assertOk()
            ->assertHeader('Content-Type', 'image/png')->streamedContent());
    }
}
