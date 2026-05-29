<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PerformanceGoal extends Model
{
    protected $fillable = [
        'company_id', 'employee_id', 'cycle_id',
        'title', 'description', 'weight', 'target', 'achieved',
        'status', 'due_date',
    ];
    protected $casts = ['due_date' => 'date'];

    public function employee() { return $this->belongsTo(Employee::class); }
    public function cycle()    { return $this->belongsTo(PerformanceCycle::class, 'cycle_id'); }
}
