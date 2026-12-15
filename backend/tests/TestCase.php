<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $connection = $app->make('db')->connection();
        if ($connection->getDriverName() !== 'mysql' || $connection->getDatabaseName() !== 'samantabhadra_test') {
            throw new RuntimeException('Pengujian memerlukan database MySQL samantabhadra_test. Jalankan php artisan config:clear terlebih dahulu.');
        }

        return $app;
    }
}
