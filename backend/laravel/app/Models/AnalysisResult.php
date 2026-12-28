<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnalysisResult extends Model
{
    protected $guarded = [];

    protected $casts = [
        'result_payload' => 'array',
    ];
}
