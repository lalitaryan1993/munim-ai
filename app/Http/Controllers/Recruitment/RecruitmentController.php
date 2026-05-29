<?php

namespace App\Http\Controllers\Recruitment;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\JobApplication;
use App\Models\JobPosting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RecruitmentController extends Controller
{
    public function index(Request $request)
    {
        $companyId = $request->user()->company_id;

        $jobs = JobPosting::where('company_id', $companyId)
            ->withCount('applications')
            ->with('department:id,name')
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
            ->when($request->search, fn ($q, $v) => $q->where('title', 'like', "%$v%"))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $stats = [
            'open_jobs'         => JobPosting::where('company_id', $companyId)->where('status', 'open')->count(),
            'total_applicants'  => JobApplication::where('company_id', $companyId)->count(),
            'in_pipeline'       => JobApplication::where('company_id', $companyId)->whereIn('status', ['screening', 'interview', 'offer'])->count(),
            'hired'             => JobApplication::where('company_id', $companyId)->where('status', 'hired')->count(),
        ];

        $departments = Department::where('company_id', $companyId)->where('is_active', true)->get(['id', 'name']);

        return Inertia::render('Recruitment/Jobs', [
            'jobs'        => $jobs,
            'stats'       => $stats,
            'departments' => $departments,
            'filters'     => $request->only(['status', 'search']),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title'           => 'required|string|max:200',
            'department_id'   => 'nullable|exists:departments,id',
            'location'        => 'nullable|string|max:100',
            'employment_type' => 'required|in:full_time,part_time,contract,intern',
            'positions'       => 'required|integer|min:1',
            'description'     => 'nullable|string',
            'requirements'    => 'nullable|string',
            'salary_min'      => 'nullable|numeric|min:0',
            'salary_max'      => 'nullable|numeric|min:0',
            'deadline'        => 'nullable|date',
        ]);

        JobPosting::create(array_merge($data, [
            'company_id' => $request->user()->company_id,
            'status'     => 'draft',
            'created_by' => $request->user()->id,
        ]));

        return back()->with('success', 'Job posting created.');
    }

    public function publish(Request $request, JobPosting $job)
    {
        abort_unless($job->company_id === $request->user()->company_id, 403);
        $job->update(['status' => 'open', 'posted_at' => now()]);
        return back()->with('success', 'Job published.');
    }

    public function close(Request $request, JobPosting $job)
    {
        abort_unless($job->company_id === $request->user()->company_id, 403);
        $job->update(['status' => 'closed']);
        return back()->with('success', 'Job closed.');
    }

    public function destroy(Request $request, JobPosting $job)
    {
        abort_unless($job->company_id === $request->user()->company_id, 403);
        $job->delete();
        return back()->with('success', 'Job posting deleted.');
    }

    public function applications(Request $request, JobPosting $job)
    {
        abort_unless($job->company_id === $request->user()->company_id, 403);

        $applications = JobApplication::where('job_posting_id', $job->id)
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
            ->latest()
            ->paginate(20)
            ->withQueryString();

        $pipeline = JobApplication::where('job_posting_id', $job->id)
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        return Inertia::render('Recruitment/Applications', [
            'job'          => $job->load('department:id,name'),
            'applications' => $applications,
            'pipeline'     => $pipeline,
            'filters'      => $request->only(['status']),
        ]);
    }

    public function storeApplication(Request $request, JobPosting $job)
    {
        abort_unless($job->company_id === $request->user()->company_id, 403);
        abort_unless($job->status === 'open', 422, 'Job is not open for applications.');

        $data = $request->validate([
            'applicant_name'  => 'required|string|max:100',
            'applicant_email' => 'required|email|max:100',
            'applicant_phone' => 'nullable|string|max:20',
            'cover_letter'    => 'nullable|string|max:3000',
            'source'          => 'nullable|string|max:50',
        ]);

        JobApplication::create(array_merge($data, [
            'job_posting_id' => $job->id,
            'company_id'     => $job->company_id,
            'status'         => 'applied',
            'applied_at'     => now(),
        ]));

        return back()->with('success', 'Application recorded.');
    }

    public function updateApplication(Request $request, JobApplication $application)
    {
        abort_unless($application->company_id === $request->user()->company_id, 403);

        $data = $request->validate([
            'status'          => 'sometimes|in:applied,screening,interview,offer,hired,rejected',
            'notes'           => 'nullable|string|max:2000',
            'offered_salary'  => 'nullable|numeric|min:0',
            'interview_date'  => 'nullable|date',
        ]);

        $application->update($data);

        // If hired, optionally mark job as filled
        if (($data['status'] ?? null) === 'hired') {
            $job = $application->jobPosting;
            $hiredCount = JobApplication::where('job_posting_id', $job->id)->where('status', 'hired')->count();
            if ($hiredCount >= $job->positions) {
                $job->update(['status' => 'filled']);
            }
        }

        return back()->with('success', 'Application updated.');
    }
}
