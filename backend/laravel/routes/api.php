<?php

use App\Http\Controllers\Api\StagingApplicationController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));
Route::apiResource('applications', StagingApplicationController::class)->only(['index', 'store', 'show']);
