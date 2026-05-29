<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PerformanceCycle extends Model
{
    protected $fillable = ['company_id', 'name', 'type', 'start_date', 'end_date', 'status'];
    protected $casts = ['start_date' => 'date', 'end_date' => 'date'];

    public function company() { return $this->belongsTo(Company::class); }
    public function reviews() { return $this->hasMany(PerformanceReview::class, 'cycle_id'); }
    public function goals()   { return $this->hasMany(PerformanceGoal::class, 'cycle_id'); }
}
