<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $guarded = [];

    protected $casts = [
        'payload' => 'array',
    ];

    public function documents()
    {
        return $this->hasMany(ApplicationDocument::class);
    }

    public function analysisResults()
    {
        return $this->hasMany(AnalysisResult::class);
    }

    public function staffDecisions()
    {
        return $this->hasMany(StaffDecision::class);
    }
}
