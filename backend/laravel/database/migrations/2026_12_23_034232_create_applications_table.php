<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->string('external_code')->unique();
            $table->string('program_code', 20)->default('PPSE')->index();
            $table->string('applicant_name', 120);
            $table->string('province', 100);
            $table->string('regency', 100);
            $table->string('program_source', 30);
            $table->unsignedTinyInteger('years_enrolled')->nullable();
            $table->string('pathway', 30);
            $table->string('status', 40)->default('baru')->index();
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
