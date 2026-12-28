<?php

namespace Database\Seeders;

use App\Models\Application;
use Illuminate\Database\Seeder;

class StagingApplicationSeeder extends Seeder
{
    public function run(): void
    {
        $applications = [
            [
                'external_code' => 'PPSE-DEMO-001',
                'applicant_name' => 'Pemohon Contoh',
                'province' => 'Provinsi Contoh',
                'regency' => 'Kabupaten Contoh',
                'status' => 'pending_review',
                'risk_band' => null,
                'payload' => [
                    'identity' => ['name' => 'Pemohon Contoh', 'nik_masked' => '************0001', 'address' => 'Alamat sintetis'],
                    'identity_extra' => ['household' => 'Satu tanggungan sintetis'],
                    'business' => ['name' => 'Usaha Contoh', 'type' => 'Perdagangan', 'address' => 'Alamat sintetis'],
                    'permit' => ['status' => 'Belum ada informasi'],
                    'needs' => ['training' => 'Pelatihan pemasaran', 'marketing' => 'Pasar lokal', 'equipment' => 'Kebutuhan usaha sintetis'],
                    'documents' => [['type' => 'Dokumen pendukung', 'status' => 'Belum dianalisis']],
                    'note' => 'Data staging sintetis; bukan data PPSE nyata.',
                ],
            ],
            [
                'external_code' => 'PPSE-DEMO-002',
                'applicant_name' => 'Penerima Sintetis Dua',
                'province' => 'Provinsi Contoh',
                'regency' => 'Kabupaten Contoh',
                'status' => 'needs_staff_review',
                'risk_band' => 'medium',
                'payload' => [
                    'identity' => ['name' => 'Penerima Sintetis Dua', 'nik_masked' => '************0002', 'address' => 'Alamat rumah sintetis'],
                    'identity_extra' => ['household' => 'Dua tanggungan sintetis'],
                    'business' => ['name' => 'Usaha Sintetis Dua', 'type' => 'Jasa', 'address' => 'Alamat usaha sintetis'],
                    'permit' => ['status' => 'Ada izin sintetis'],
                    'needs' => ['training' => 'Pelatihan administrasi', 'marketing' => 'Media sosial', 'equipment' => 'Peralatan sintetis'],
                    'documents' => [['type' => 'KTP/KK', 'status' => 'Belum dianalisis']],
                    'note' => 'Data staging sintetis; bukan data PPSE nyata.',
                ],
            ],
            [
                'external_code' => 'PPSE-DEMO-003',
                'applicant_name' => 'Penerima Sintetis Tiga',
                'province' => 'Provinsi Contoh',
                'regency' => 'Kabupaten Contoh',
                'status' => 'completed',
                'risk_band' => 'low',
                'payload' => [
                    'identity' => ['name' => 'Penerima Sintetis Tiga', 'nik_masked' => '************0003', 'address' => 'Alamat rumah sintetis'],
                    'identity_extra' => ['household' => 'Tiga tanggungan sintetis'],
                    'business' => ['name' => 'Usaha Sintetis Tiga', 'type' => 'Produksi', 'address' => 'Alamat usaha sintetis'],
                    'permit' => ['status' => 'Belum ada informasi'],
                    'needs' => ['training' => 'Pelatihan produksi', 'marketing' => 'Pasar lokal', 'equipment' => 'Bahan baku sintetis'],
                    'documents' => [['type' => 'Izin usaha', 'status' => 'Belum dianalisis']],
                    'note' => 'Data staging sintetis; bukan data PPSE nyata.',
                ],
            ],
        ];

        foreach ($applications as $application) {
            Application::query()->updateOrCreate(
                ['external_code' => $application['external_code']],
                $application,
            );
        }
    }
}
