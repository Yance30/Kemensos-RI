<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use Illuminate\Http\Request;

class StagingApplicationController extends Controller
{
    public function index()
    {
        return response()->json([
            'data' => Application::query()
                ->latest()
                ->limit(100)
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'external_code' => ['required', 'string', 'max:100', 'unique:applications,external_code'],
            'applicant_name' => ['required', 'string', 'max:255'],
            'province' => ['nullable', 'string', 'max:100'],
            'regency' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', 'string', 'max:50'],
            'risk_band' => ['nullable', 'string', 'max:50'],
            'payload' => ['nullable', 'array'],
        ]);

        $application = Application::create($validated);
        return response()->json(['data' => $application], 201);
    }

    public function show(Application $application)
    {
        $application->load(['documents', 'analysisResults', 'staffDecisions']);
        return response()->json(['data' => $application]);
    }
}
