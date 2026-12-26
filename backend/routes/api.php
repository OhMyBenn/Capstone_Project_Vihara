<?php

use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\FeedbackEmailController;
use App\Http\Controllers\ManageController;
use App\Http\Controllers\TemplePhotoController;
use App\Http\Middleware\RequireManager;
use App\Services\Content;
use Illuminate\Support\Facades\Route;

Route::get('/vihara', fn (Content $content) => [
    'photo' => TemplePhotoController::version(),
    ...$content->published(),
]);

Route::get('/vihara/photo', [TemplePhotoController::class, 'show']);

Route::post('/feedback', [FeedbackController::class, 'store'])->middleware('throttle:5,1,feedback:');

Route::post('/feedback/check', [FeedbackController::class, 'check'])->middleware('throttle:10,1,feedback-check:');

Route::post('/feedback/email', [FeedbackEmailController::class, 'requestVerification'])
    ->middleware('throttle:5,1,feedback-email:');
Route::post('/feedback/email/verify', [FeedbackEmailController::class, 'verify'])
    ->middleware('throttle:10,1,feedback-verify:');

Route::middleware(['throttle:20,1', RequireManager::class])->group(function () {
    Route::match(['get', 'put'], '/manage', ManageController::class);
    Route::post('/manage/photo', [TemplePhotoController::class, 'store']);
    Route::post('/manage/feedback/{id}/reply', [FeedbackController::class, 'reply'])->whereNumber('id');
    Route::get('/manage/feedback', [FeedbackController::class, 'index']);
});