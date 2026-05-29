<?php

namespace App\Http\Controllers\Performance;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\PerformanceCycle;
use App\Models\PerformanceGoal;
use App\Models\PerformanceReview;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PerformanceController extends Controller
{
    public function index(Request $request)
    {
        $companyId = $request->user()->company_id;

        $cycles = PerformanceCycle::where('company_id', $companyId)
            ->withCount('reviews')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $stats = [
            'total_cycles'   => PerformanceCycle::where('company_id', $companyId)->count(),
            'active_cycles'  => PerformanceCycle::where('company_id', $companyId)->where('status', 'active')->count(),
            'total_reviews'  => PerformanceReview::where('company_id', $companyId)->count(),
            'completed'      => PerformanceReview::where('company_id', $companyId)->where('status', 'completed')->count(),
            'pending'        => PerformanceReview::where('company_id', $companyId)->where('status', 'pending')->count(),
            'avg_rating'     => round(PerformanceReview::where('company_id', $companyId)->whereNotNull('final_rating')->avg('final_rating') ?? 0, 1),
        ];

        return Inertia::render('Performance/Index', [
            'cycles' => $cycles,
            'stats'  => $stats,
        ]);
    }

    public function storeCycle(Request $request)
    {
        $data = $request->validate([
            'name'       => 'required|string|max:100',
            'type'       => 'required|in:annual,half_yearly,quarterly',
            'start_date' => 'required|date',
            'end_date'   => 'required|date|after:start_date',
        ]);

        PerformanceCycle::create(array_merge($data, [
            'company_id' => $request->user()->company_id,
            'status'     => 'draft',
        ]));

        return back()->with('success', 'Review cycle created.');
    }

    public function activateCycle(Request $request, PerformanceCycle $cycle)
    {
        abort_unless($cycle->company_id === $request->user()->company_id, 403);

        // Create pending reviews for all active employees
        $companyId = $request->user()->company_id;
        $employees = Employee::where('company_id', $companyId)->where('status', 'active')->get();

        foreach ($employees as $emp) {
            PerformanceReview::firstOrCreate(
                ['company_id' => $companyId, 'cycle_id' => $cycle->id, 'employee_id' => $emp->id],
                ['status' => 'pending']
            );
        }

        $cycle->update(['status' => 'active']);
        return back()->with('success', 'Cycle activated. Reviews created for all active employees.');
    }

    public function closeCycle(Request $request, PerformanceCycle $cycle)
    {
        abort_unless($cycle->company_id === $request->user()->company_id, 403);
        $cycle->update(['status' => 'closed']);
        return back()->with('success', 'Cycle closed.');
    }

    public function destroyCycle(Request $request, PerformanceCycle $cycle)
    {
        abort_unless($cycle->company_id === $request->user()->company_id, 403);
        $cycle->delete();
        return back()->with('success', 'Cycle deleted.');
    }

    public function reviews(Request $request, PerformanceCycle $cycle)
    {
        abort_unless($cycle->company_id === $request->user()->company_id, 403);

        $reviews = PerformanceReview::where('cycle_id', $cycle->id)
            ->with('employee:id,first_name,last_name,employee_code,designation,department_id', 'employee.department:id,name')
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
            ->orderBy('created_at')
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('Performance/Reviews', [
            'cycle'   => $cycle,
            'reviews' => $reviews,
            'filters' => $request->only(['status']),
        ]);
    }

    public function submitSelfReview(Request $request, PerformanceReview $review)
    {
        abort_unless($review->company_id === $request->user()->company_id, 403);

        $data = $request->validate([
            'self_rating'   => 'required|numeric|min:1|max:5',
            'self_comments' => 'required|string|max:2000',
        ]);

        $review->update(array_merge($data, [
            'status'             => 'self_submitted',
            'self_submitted_at'  => now(),
        ]));

        return back()->with('success', 'Self-review submitted.');
    }

    public function submitManagerReview(Request $request, PerformanceReview $review)
    {
        abort_unless($review->company_id === $request->user()->company_id, 403);

        $data = $request->validate([
            'manager_rating'   => 'required|numeric|min:1|max:5',
            'manager_comments' => 'required|string|max:2000',
            'final_rating'     => 'required|numeric|min:1|max:5',
        ]);

        $review->update(array_merge($data, [
            'reviewer_id'          => $request->user()->id,
            'status'               => 'completed',
            'manager_reviewed_at'  => now(),
        ]));

        return back()->with('success', 'Manager review submitted.');
    }

    // Goals
    public function goals(Request $request)
    {
        $companyId = $request->user()->company_id;

        $employees = Employee::where('company_id', $companyId)
            ->where('status', 'active')
            ->orderBy('first_name')
            ->get(['id', 'first_name', 'last_name', 'employee_code']);

        $selectedEmployee = $request->employee_id;

        $goals = PerformanceGoal::where('company_id', $companyId)
            ->when($selectedEmployee, fn ($q, $v) => $q->where('employee_id', $v))
            ->when($request->status, fn ($q, $v) => $q->where('status', $v))
            ->with('employee:id,first_name,last_name,employee_code', 'cycle:id,name')
            ->latest()
            ->paginate(20)
            ->withQueryString();

        $cycles = PerformanceCycle::where('company_id', $companyId)
            ->latest()->get(['id', 'name', 'status']);

        return Inertia::render('Performance/Goals', [
            'goals'     => $goals,
            'employees' => $employees,
            'cycles'    => $cycles,
            'filters'   => $request->only(['employee_id', 'status']),
        ]);
    }

    public function storeGoal(Request $request)
    {
        $data = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'cycle_id'    => 'nullable|exists:performance_cycles,id',
            'title'       => 'required|string|max:200',
            'description' => 'nullable|string|max:1000',
            'weight'      => 'nullable|integer|min:0|max:100',
            'target'      => 'nullable|string|max:200',
            'due_date'    => 'nullable|date',
        ]);

        PerformanceGoal::create(array_merge($data, [
            'company_id' => $request->user()->company_id,
            'status'     => 'in_progress',
        ]));

        return back()->with('success', 'Goal added.');
    }

    public function updateGoal(Request $request, PerformanceGoal $goal)
    {
        abort_unless($goal->company_id === $request->user()->company_id, 403);

        $data = $request->validate([
            'title'       => 'sometimes|string|max:200',
            'description' => 'nullable|string|max:1000',
            'weight'      => 'nullable|integer|min:0|max:100',
            'target'      => 'nullable|string|max:200',
            'achieved'    => 'nullable|string|max:200',
            'status'      => 'sometimes|in:in_progress,completed,missed',
            'due_date'    => 'nullable|date',
        ]);

        $goal->update($data);
        return back()->with('success', 'Goal updated.');
    }

    public function destroyGoal(Request $request, PerformanceGoal $goal)
    {
        abort_unless($goal->company_id === $request->user()->company_id, 403);
        $goal->delete();
        return back()->with('success', 'Goal deleted.');
    }
}
