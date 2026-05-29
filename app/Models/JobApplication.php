<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JobApplication extends Model
{
    protected $fillable = [
        'job_posting_id', 'company_id', 'applicant_name', 'applicant_email',
        'applicant_phone', 'resume_path', 'cover_letter', 'source',
        'status', 'notes', 'offered_salary', 'interview_date', 'assigned_to', 'applied_at',
    ];
    protected $casts = [
        'interview_date' => 'date',
        'applied_at'     => 'datetime',
        'offered_salary' => 'decimal:2',
    ];

    public function jobPosting()  { return $this->belongsTo(JobPosting::class); }
    public function assignedUser(){ return $this->belongsTo(User::class, 'assigned_to'); }
}
