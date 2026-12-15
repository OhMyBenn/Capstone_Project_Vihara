<?php

namespace Database\Seeders;

use App\Services\Content;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(Content $content): void
    {
        if (! DB::table('profiles')->exists()) {
            $content->replace(json_decode(file_get_contents(database_path('content.json')), true, flags: JSON_THROW_ON_ERROR));
        }
    }
}
