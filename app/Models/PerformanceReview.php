<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PerformanceReview extends Model
{
    protected $fillable = [
        'company_id', 'cycle_id', 'employee_id', 'reviewer_id',
        'self_rating', 'manager_rating', 'final_rating',
        'self_comments', 'manager_comments', 'status',
        'self_submitted_at', 'manager_reviewed_at',
    ];
    protected $casts = [
        'self_submitted_at'    => 'datetime',
        'manager_reviewed_at'  => 'datetime',
        'self_rating'          => 'decimal:1',
        'manager_rating'       => 'decimal:1',
        'final_rating'         => 'decimal:1',
    ];

    public function cycle()    { return $this->belongsTo(PerformanceCycle::class, 'cycle_id'); }
    public function employee() { return $this->belongsTo(Employee::class); }
    public function reviewer() { return $this->belongsTo(User::class, 'reviewer_id'); }
}
