<?php

use App\Http\Controllers\Api\StagingApplicationController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json([
    'status' => 'ok',
    'service' => 'ppse-staging-api',
]));

Route::get('/applications', [StagingApplicationController::class, 'index']);
Route::post('/applications', [StagingApplicationController::class, 'store']);
Route::patch('/applications/{application}/status', [StagingApplicationController::class, 'updateStatus']);
