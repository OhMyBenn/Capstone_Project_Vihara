<?php

use App\Services\Content;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Validation\ValidationException;

Artisan::command('vihara:export {file}', function (Content $content) {
    $json = json_encode($content->read(false), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    if (file_put_contents($this->argument('file'), $json.PHP_EOL) === false) {
        return 1;
    }
    $this->info('Data tersimpan.');
})->purpose('Ekspor profil, semua agenda dan arsip lengkap ke berkas JSON');

Artisan::command('vihara:import {file} {--force}', function (Content $content) {
    $file = $this->argument('file');
    if (! is_readable($file) || ! is_file($file)) {
        $this->error('Berkas tidak dapat dibaca.');

        return 1;
    }
    if (! $this->option('force') && ! $this->confirm('Ganti seluruh konten dengan isi berkas ini?')) {
        return 1;
    }
    try {
        $data = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
        $content->replace(is_array($data) ? $data : []);
    } catch (ValidationException $e) {
        foreach ($e->errors() as $errors) {
            $this->error(implode(' ', $errors));
        }

        return 1;
    } catch (JsonException $e) {
        $this->error($e->getMessage());

        return 1;
    }
    $this->info('Konten berhasil diperbarui.');
})->purpose('Validasi dan ganti seluruh konten dari JSON');
