<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobPosting extends Model
{
    protected $fillable = [
        'company_id', 'department_id', 'title', 'location', 'employment_type',
        'description', 'requirements', 'positions', 'salary_min', 'salary_max',
        'status', 'posted_at', 'deadline', 'created_by',
    ];
    protected $casts = [
        'posted_at' => 'date', 'deadline' => 'date',
        'salary_min' => 'decimal:2', 'salary_max' => 'decimal:2',
    ];

    public function company()      { return $this->belongsTo(Company::class); }
    public function department()   { return $this->belongsTo(Department::class); }
    public function applications() { return $this->hasMany(JobApplication::class); }
}
