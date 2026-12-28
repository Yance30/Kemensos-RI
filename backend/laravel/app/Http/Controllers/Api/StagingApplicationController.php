<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Application;
use App\Models\ApplicationStatusHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class StagingApplicationController extends Controller
{
    private const STATUSES = [
        'baru',
        'verifikasi_data',
        'asesmen_3a',
        'perlu_klarifikasi',
        'direkomendasikan',
        'tidak_direkomendasikan',
        'intervensi_berjalan',
        'pemantauan',
        'graduasi_rujukan',
    ];

    public function index()
    {
        return response()->json([
            'data' => Application::query()
                ->where('program_code', 'PPSE')
                ->latest()
                ->limit(100)
                ->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'applicant_name' => ['required', 'string', 'max:120'],
            'province' => ['required', 'string', 'max:100'],
            'regency' => ['required', 'string', 'max:100'],
            'program_source' => ['required', 'in:pkh,sembako,atensi'],
            'years_enrolled' => ['nullable', 'integer', 'min:0', 'max:80'],
            'pathway' => ['required', 'in:usaha,akses_kerja,kelompok'],
            'payload' => ['required', 'array:business,three_a,staff_note,prototype_notice'],
            'payload.three_a' => ['required', 'array:ability,asset,access'],
            'payload.three_a.ability' => ['nullable', 'string', 'max:1000'],
            'payload.three_a.asset' => ['nullable', 'string', 'max:1000'],
            'payload.three_a.access' => ['nullable', 'string', 'max:1000'],
            'payload.business' => ['nullable', 'array:name,stage'],
            'payload.business.name' => ['nullable', 'string', 'max:120'],
            'payload.business.stage' => ['nullable', 'in:rencana,merintis,berjalan,akses_kerja'],
            'payload.staff_note' => ['nullable', 'string', 'max:1500'],
            'payload.prototype_notice' => ['nullable', 'string', 'max:200'],
        ]);

        do {
            $externalCode = 'PPSE-' . now()->format('ymd') . '-' . Str::upper(Str::random(5));
        } while (Application::query()->where('external_code', $externalCode)->exists());

        $application = Application::create([
            'external_code' => $externalCode,
            'program_code' => 'PPSE',
            'applicant_name' => $validated['applicant_name'],
            'province' => $validated['province'],
            'regency' => $validated['regency'],
            'program_source' => $validated['program_source'],
            'years_enrolled' => $validated['years_enrolled'] ?? null,
            'pathway' => $validated['pathway'],
            'status' => 'baru',
            'payload' => $validated['payload'],
        ]);

        return response()->json(['data' => $application], 201);
    }

    public function updateStatus(Request $request, Application $application)
    {
        abort_unless($application->program_code === 'PPSE', 404);

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:' . implode(',', self::STATUSES)],
        ]);

        $previousStatus = $application->status;
        $application->update(['status' => $validated['status']]);

        ApplicationStatusHistory::create([
            'application_id' => $application->id,
            'from_status' => $previousStatus,
            'to_status' => $validated['status'],
            'note' => 'Pembaruan status internal prototipe PPSE; bukan keputusan resmi.',
        ]);

        return response()->json(['data' => $application->refresh(), 'previous_status' => $previousStatus]);
    }
}
