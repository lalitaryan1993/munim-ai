import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import { Download, FileText } from 'lucide-react'

const REPORTS = [
    { key: 'payroll',    label: 'Payroll Register' },
    { key: 'pf',         label: 'PF Register' },
    { key: 'pt',         label: 'PT Register' },
    { key: 'attendance', label: 'Attendance Register' },
]

function applyFilter(overrides, current) {
    router.get('/compliance', { ...current, ...overrides }, { preserveState: true })
}

export default function ComplianceIndex({ report, month, rows, totals, filters }) {
    const go = (key, val) => applyFilter({ [key]: val }, filters)

    return (
        <AppLayout>
            <Head title="Compliance Reports" />
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Compliance Reports</h1>
                        <p className="text-muted-foreground text-sm mt-1">Statutory registers and compliance registers</p>
                    </div>
                    <a
                        href={`/compliance?report=${report}&month=${month}&format=csv`}
                        className="inline-flex items-center gap-2 h-9 px-3 rounded-md border border-input bg-background text-sm font-medium hover:bg-muted transition-colors"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </a>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="p-4 flex flex-wrap gap-3">
                        <div className="flex gap-1">
                            {REPORTS.map(r => (
                                <button
                                    key={r.key}
                                    onClick={() => go('report', r.key)}
                                    className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${report === r.key ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}
                                >
                                    {r.label}
                                </button>
                            ))}
                        </div>
                        <input
                            type="month"
                            value={month}
                            onChange={e => go('month', e.target.value)}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        />
                    </CardContent>
                </Card>

                {/* Report content */}
                {report === 'attendance' ? (
                    <AttendanceReport rows={rows} totals={totals} />
                ) : (
                    <PayrollReport report={report} rows={rows} totals={totals} />
                )}
            </div>
        </AppLayout>
    )
}

function PayrollReport({ report, rows, totals }) {
    const isPF = report === 'pf'
    const isPT = report === 'pt'

    if (rows.length === 0) {
        return (
            <Card>
                <CardContent className="py-16 text-center text-muted-foreground">
                    <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    No payroll data found for the selected month.
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    {isPF ? 'PF Register' : isPT ? 'PT Register' : 'Payroll Register'}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Emp Code</TableHead>
                            <TableHead>Name</TableHead>
                            {!isPF && !isPT && <>
                                <TableHead className="text-center">Work Days</TableHead>
                                <TableHead className="text-center">Present</TableHead>
                                <TableHead className="text-center">LOP</TableHead>
                            </>}
                            <TableHead className="text-right">Basic</TableHead>
                            {!isPT && <TableHead className="text-right">{isPF ? 'Gross' : 'HRA'}</TableHead>}
                            {!isPF && !isPT && <TableHead className="text-right">Gross</TableHead>}
                            {!isPT && <>
                                <TableHead className="text-right">Emp PF</TableHead>
                                {isPF && <TableHead className="text-right">Employer PF</TableHead>}
                                {isPF && <TableHead className="text-right">Total PF</TableHead>}
                            </>}
                            {!isPF && !isPT && <>
                                <TableHead className="text-right">PT</TableHead>
                                <TableHead className="text-right">TDS</TableHead>
                                <TableHead className="text-right">Total Ded.</TableHead>
                            </>}
                            {isPT && <TableHead className="text-right">PT</TableHead>}
                            {!isPF && !isPT && <TableHead className="text-right font-bold">Net Pay</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row, i) => (
                            <TableRow key={i}>
                                <TableCell className="font-mono text-sm">{row.employee_code}</TableCell>
                                <TableCell className="font-medium">{row.name}</TableCell>
                                {!isPF && !isPT && <>
                                    <TableCell className="text-center text-sm">{row.working_days}</TableCell>
                                    <TableCell className="text-center text-sm">{row.present_days}</TableCell>
                                    <TableCell className="text-center text-sm text-destructive">{row.lop_days || '—'}</TableCell>
                                </>}
                                <TableCell className="text-right text-sm">{formatCurrency(row.basic)}</TableCell>
                                {!isPT && <TableCell className="text-right text-sm">{formatCurrency(isPF ? row.gross : row.hra)}</TableCell>}
                                {!isPF && !isPT && <TableCell className="text-right text-sm">{formatCurrency(row.gross)}</TableCell>}
                                {!isPT && <>
                                    <TableCell className="text-right text-sm">{formatCurrency(row.employee_pf ?? row.pf)}</TableCell>
                                    {isPF && <TableCell className="text-right text-sm">{formatCurrency(row.employer_pf)}</TableCell>}
                                    {isPF && <TableCell className="text-right text-sm font-medium">{formatCurrency(row.total_pf)}</TableCell>}
                                </>}
                                {!isPF && !isPT && <>
                                    <TableCell className="text-right text-sm">{formatCurrency(row.pt)}</TableCell>
                                    <TableCell className="text-right text-sm">{formatCurrency(row.tds)}</TableCell>
                                    <TableCell className="text-right text-sm">{formatCurrency(row.total_deductions)}</TableCell>
                                </>}
                                {isPT && <TableCell className="text-right text-sm font-medium">{formatCurrency(row.pt)}</TableCell>}
                                {!isPF && !isPT && <TableCell className="text-right text-sm font-bold">{formatCurrency(row.net_pay)}</TableCell>}
                            </TableRow>
                        ))}
                        {/* Totals row */}
                        <TableRow className="bg-muted/50 font-semibold">
                            <TableCell colSpan={isPF || isPT ? 2 : 5} className="text-sm">Total</TableCell>
                            <TableCell className="text-right text-sm">{formatCurrency(totals.basic)}</TableCell>
                            {!isPT && <TableCell className="text-right text-sm">{formatCurrency(isPF ? totals.gross : totals.hra)}</TableCell>}
                            {!isPF && !isPT && <TableCell className="text-right text-sm">{formatCurrency(totals.gross)}</TableCell>}
                            {!isPT && <>
                                <TableCell className="text-right text-sm">{formatCurrency(totals.employee_pf ?? totals.pf)}</TableCell>
                                {isPF && <TableCell className="text-right text-sm">{formatCurrency(totals.employer_pf)}</TableCell>}
                                {isPF && <TableCell className="text-right text-sm">{formatCurrency(totals.total_pf)}</TableCell>}
                            </>}
                            {!isPF && !isPT && <>
                                <TableCell className="text-right text-sm">{formatCurrency(totals.pt)}</TableCell>
                                <TableCell className="text-right text-sm">{formatCurrency(totals.tds)}</TableCell>
                                <TableCell className="text-right text-sm">{formatCurrency(totals.total_deductions)}</TableCell>
                            </>}
                            {isPT && <TableCell className="text-right text-sm">{formatCurrency(totals.pt)}</TableCell>}
                            {!isPF && !isPT && <TableCell className="text-right text-sm">{formatCurrency(totals.net_pay)}</TableCell>}
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

function AttendanceReport({ rows, totals }) {
    const days = totals.days ?? 31
    const dayNums = Array.from({ length: days }, (_, i) => i + 1)

    const STATUS_COLOR = {
        'P': 'text-emerald-600', 'L': 'text-amber-600', 'H': 'text-blue-600',
        'A': 'text-red-600', 'W': 'text-sky-600', 'O': 'text-purple-600',
    }

    if (rows.length === 0) {
        return (
            <Card>
                <CardContent className="py-16 text-center text-muted-foreground">
                    <FileText className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    No attendance data found for the selected month.
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Attendance Register</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">P=Present L=Late H=Holiday A=Absent W=WFH O=On Duty</p>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="sticky left-0 bg-background z-10">Code</TableHead>
                            <TableHead className="sticky left-16 bg-background z-10 min-w-[140px]">Name</TableHead>
                            {dayNums.map(d => <TableHead key={d} className="text-center w-8 px-1 text-xs">{d}</TableHead>)}
                            <TableHead className="text-center text-green-600">P</TableHead>
                            <TableHead className="text-center text-red-600">A</TableHead>
                            <TableHead className="text-center text-purple-600">L</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row, i) => (
                            <TableRow key={i}>
                                <TableCell className="sticky left-0 bg-background font-mono text-xs z-10">{row.employee_code}</TableCell>
                                <TableCell className="sticky left-16 bg-background font-medium text-sm z-10">{row.name}</TableCell>
                                {dayNums.map(d => {
                                    const val = row.days?.[d] ?? '—'
                                    return (
                                        <TableCell key={d} className={`text-center text-xs px-1 font-medium ${STATUS_COLOR[val] ?? 'text-muted-foreground'}`}>
                                            {val}
                                        </TableCell>
                                    )
                                })}
                                <TableCell className="text-center text-sm text-emerald-600 font-medium">{row.present}</TableCell>
                                <TableCell className="text-center text-sm text-red-600 font-medium">{row.absent}</TableCell>
                                <TableCell className="text-center text-sm text-purple-600 font-medium">{row.leave}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
