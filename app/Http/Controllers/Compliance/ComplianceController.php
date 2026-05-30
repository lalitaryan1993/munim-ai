<?php

namespace App\Http\Controllers\Compliance;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Payslip;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ComplianceController extends Controller
{
    public function index(Request $request)
    {
        $companyId = $request->user()->company_id;
        $month  = $request->month  ?? now()->format('Y-m');
        $report = $request->report ?? 'payroll';

        $data = match ($report) {
            'pf'         => $this->pfRegister($companyId, $month),
            'pt'         => $this->ptRegister($companyId, $month),
            'attendance' => $this->attendanceRegister($companyId, $month),
            default      => $this->payrollRegister($companyId, $month),
        };

        if ($request->format === 'csv') {
            return $this->downloadCsv($report, $month, $data['rows']);
        }

        return Inertia::render('Compliance/Index', [
            'report'  => $report,
            'month'   => $month,
            'rows'    => $data['rows'],
            'totals'  => $data['totals'],
            'filters' => $request->only(['month', 'report']),
        ]);
    }

    private function downloadCsv(string $report, string $month, array $rows): \Symfony\Component\HttpFoundation\StreamedResponse
    {
        $filename = "{$report}-register-{$month}.csv";

        $headers = match ($report) {
            'pf'         => ['Emp Code', 'Name', 'Basic', 'Gross', 'Employee PF', 'Employer PF', 'Total PF'],
            'pt'         => ['Emp Code', 'Name', 'Gross', 'Professional Tax'],
            'attendance' => ['Emp Code', 'Name', 'Present', 'Absent', 'Leave', 'Holiday'],
            default      => ['Emp Code', 'Name', 'Working Days', 'Present', 'LOP', 'Basic', 'HRA', 'Gross', 'PF', 'PT', 'TDS', 'Total Deductions', 'Net Pay'],
        };

        return response()->streamDownload(function () use ($rows, $headers) {
            $out = fopen('php://output', 'w');
            fputcsv($out, $headers);
            foreach ($rows as $row) {
                fputcsv($out, array_values($row));
            }
            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    private function payrollRegister(string $companyId, string $month): array
    {
        $payslips = Payslip::where('company_id', $companyId)
            ->where('month', $month)
            ->with('employee:id,employee_code,user_id')
            ->with(['employee.user:id,name'])
            ->orderBy('id')
            ->get();

        $rows = $payslips->map(fn ($p) => [
            'employee_code'    => $p->employee?->employee_code ?? '—',
            'name'             => $p->employee?->user?->name ?? '—',
            'working_days'     => $p->working_days,
            'present_days'     => $p->present_days,
            'lop_days'         => $p->lop_days,
            'basic'            => (float) $p->basic_salary,
            'hra'              => (float) ($p->hra ?? 0),
            'gross'            => (float) $p->gross_earnings,
            'pf'               => (float) ($p->employee_pf ?? 0),
            'pt'               => (float) ($p->professional_tax ?? 0),
            'tds'              => (float) ($p->tds ?? 0),
            'total_deductions' => (float) $p->total_deductions,
            'net_pay'          => (float) $p->net_pay,
        ])->values()->all();

        $totals = [
            'basic'            => array_sum(array_column($rows, 'basic')),
            'hra'              => array_sum(array_column($rows, 'hra')),
            'gross'            => array_sum(array_column($rows, 'gross')),
            'pf'               => array_sum(array_column($rows, 'pf')),
            'pt'               => array_sum(array_column($rows, 'pt')),
            'tds'              => array_sum(array_column($rows, 'tds')),
            'total_deductions' => array_sum(array_column($rows, 'total_deductions')),
            'net_pay'          => array_sum(array_column($rows, 'net_pay')),
        ];

        return compact('rows', 'totals');
    }

    private function pfRegister(string $companyId, string $month): array
    {
        $payslips = Payslip::where('company_id', $companyId)
            ->where('month', $month)
            ->with('employee:id,employee_code,user_id')
            ->with(['employee.user:id,name'])
            ->orderBy('id')
            ->get();

        $rows = $payslips->map(fn ($p) => [
            'employee_code'  => $p->employee?->employee_code ?? '—',
            'name'           => $p->employee?->user?->name ?? '—',
            'basic'          => (float) $p->basic_salary,
            'gross'          => (float) $p->gross_earnings,
            'employee_pf'    => (float) ($p->employee_pf ?? 0),
            'employer_pf'    => (float) ($p->employer_pf ?? 0),
            'total_pf'       => (float) (($p->employee_pf ?? 0) + ($p->employer_pf ?? 0)),
        ])->values()->all();

        $totals = [
            'basic'       => array_sum(array_column($rows, 'basic')),
            'gross'       => array_sum(array_column($rows, 'gross')),
            'employee_pf' => array_sum(array_column($rows, 'employee_pf')),
            'employer_pf' => array_sum(array_column($rows, 'employer_pf')),
            'total_pf'    => array_sum(array_column($rows, 'total_pf')),
        ];

        return compact('rows', 'totals');
    }

    private function ptRegister(string $companyId, string $month): array
    {
        $payslips = Payslip::where('company_id', $companyId)
            ->where('month', $month)
            ->with('employee:id,employee_code,user_id')
            ->with(['employee.user:id,name'])
            ->orderBy('id')
            ->get();

        $rows = $payslips->map(fn ($p) => [
            'employee_code' => $p->employee?->employee_code ?? '—',
            'name'          => $p->employee?->user?->name ?? '—',
            'gross'         => (float) $p->gross_earnings,
            'pt'            => (float) ($p->professional_tax ?? 0),
        ])->filter(fn ($r) => $r['pt'] > 0)->values()->all();

        $totals = [
            'gross' => array_sum(array_column($rows, 'gross')),
            'pt'    => array_sum(array_column($rows, 'pt')),
        ];

        return compact('rows', 'totals');
    }

    private function attendanceRegister(string $companyId, string $month): array
    {
        [$year, $mon] = explode('-', $month);
        $start = \Carbon\Carbon::create($year, $mon, 1)->startOfMonth();
        $end   = $start->copy()->endOfMonth();
        $days  = (int) $start->daysInMonth;

        $employees = Employee::where('company_id', $companyId)
            ->where('status', 'active')
            ->with('user:id,name')
            ->get(['id', 'employee_code', 'user_id']);

        $attendances = Attendance::where('company_id', $companyId)
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()])
            ->get(['employee_id', 'date', 'status'])
            ->groupBy('employee_id');

        $rows = $employees->map(function ($emp) use ($attendances, $days) {
            $empAtt = $attendances->get($emp->id, collect());
            $byDate = $empAtt->keyBy(fn ($a) => \Carbon\Carbon::parse($a->date)->day);

            $present  = $empAtt->whereIn('status', ['present', 'late', 'half_day', 'wfh', 'on_duty'])->count();
            $absent   = $empAtt->where('status', 'absent')->count();
            $leave    = $empAtt->where('status', 'leave')->count();
            $holiday  = $empAtt->where('status', 'holiday')->count();

            $daily = [];
            for ($d = 1; $d <= $days; $d++) {
                $daily[$d] = $byDate->has($d) ? strtoupper(substr($byDate[$d]->status, 0, 1)) : '—';
            }

            return [
                'employee_code' => $emp->employee_code,
                'name'          => $emp->user?->name ?? '—',
                'present'       => $present,
                'absent'        => $absent,
                'leave'         => $leave,
                'holiday'       => $holiday,
                'days'          => $daily,
            ];
        })->values()->all();

        $totals = [
            'days' => $days,
        ];

        return compact('rows', 'totals');
    }
}
