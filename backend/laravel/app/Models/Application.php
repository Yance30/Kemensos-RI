<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    protected $guarded = [];

    protected $casts = [
        'payload' => 'array',
        'years_enrolled' => 'integer',
    ];

    public function statusHistory()
    {
        return $this->hasMany(ApplicationStatusHistory::class);
    }
}
