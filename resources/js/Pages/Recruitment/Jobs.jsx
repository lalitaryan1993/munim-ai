import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DatePicker } from '@/components/ui/date-picker'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Briefcase, Users, TrendingUp, CheckCircle2, Plus, Search, Eye, Play, Lock, Trash2 } from 'lucide-react'

const statusVariant = { draft: 'secondary', open: 'success', closed: 'outline', filled: 'default' }
const typeLabel     = { full_time: 'Full Time', part_time: 'Part Time', contract: 'Contract', intern: 'Intern' }

const emptyForm = {
    title: '', department_id: '', location: '', employment_type: 'full_time',
    positions: 1, description: '', requirements: '', salary_min: '', salary_max: '', deadline: '',
}

function StatCard({ icon: Icon, label, value, color = 'text-primary', bg = 'bg-primary/10' }) {
    return (
        <Card>
            <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${bg}`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="text-2xl font-bold tabular-nums">{value}</p>
                </div>
            </CardContent>
        </Card>
    )
}

export default function RecruitmentJobs({ jobs, stats, departments, filters }) {
    const list   = jobs.data ?? []
    const [open, setOpen]   = useState(false)
    const [form, setForm]   = useState(emptyForm)
    const [search, setSearch] = useState(filters.search ?? '')

    const submit = (e) => {
        e.preventDefault()
        router.post('/recruitment/jobs', form, { onSuccess: () => { setOpen(false); setForm(emptyForm) } })
    }

    const applyFilter = (next) => {
        router.get('/recruitment/jobs', { ...filters, search, ...next }, { preserveState: true })
    }

    return (
        <AppLayout>
            <Head title="Recruitment" />
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Recruitment</h1>
                        <p className="text-muted-foreground text-sm mt-1">Manage job openings and applicants</p>
                    </div>
                    <Button onClick={() => setOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" /> Post a Job
                    </Button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={Briefcase}    label="Open Jobs"       value={stats.open_jobs}        color="text-green-600"  bg="bg-green-100 dark:bg-green-900/30" />
                    <StatCard icon={Users}         label="Total Applicants" value={stats.total_applicants} color="text-blue-600"   bg="bg-blue-100 dark:bg-blue-900/30" />
                    <StatCard icon={TrendingUp}    label="In Pipeline"     value={stats.in_pipeline}      color="text-amber-600"  bg="bg-amber-100 dark:bg-amber-900/30" />
                    <StatCard icon={CheckCircle2}  label="Hired"           value={stats.hired}            color="text-emerald-600" bg="bg-emerald-100 dark:bg-emerald-900/30" />
                </div>

                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex flex-wrap gap-3">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input placeholder="Search jobs..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyFilter()} className="pl-9" />
                            </div>
                            <select defaultValue={filters.status ?? ''} onChange={e => applyFilter({ status: e.target.value })} className="h-9 rounded-md border border-input bg-background px-3 text-sm min-w-[140px]">
                                <option value="">All Status</option>
                                <option value="draft">Draft</option>
                                <option value="open">Open</option>
                                <option value="closed">Closed</option>
                                <option value="filled">Filled</option>
                            </select>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Job Title</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Positions</TableHead>
                                    <TableHead>Salary Range</TableHead>
                                    <TableHead>Deadline</TableHead>
                                    <TableHead>Applicants</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {list.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                                            <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            No job postings yet
                                        </TableCell>
                                    </TableRow>
                                ) : list.map(job => (
                                    <TableRow key={job.id}>
                                        <TableCell className="font-medium">{job.title}</TableCell>
                                        <TableCell className="text-sm">{job.department?.name ?? '—'}</TableCell>
                                        <TableCell className="text-sm">{typeLabel[job.employment_type] ?? job.employment_type}</TableCell>
                                        <TableCell className="text-sm text-center">{job.positions}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {job.salary_min || job.salary_max
                                                ? `${job.salary_min ? formatCurrency(job.salary_min) : '—'} – ${job.salary_max ? formatCurrency(job.salary_max) : '—'}`
                                                : '—'}
                                        </TableCell>
                                        <TableCell className="text-sm">{job.deadline ? formatDate(job.deadline) : '—'}</TableCell>
                                        <TableCell className="text-sm text-center">{job.applications_count ?? 0}</TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant[job.status] ?? 'secondary'} className="capitalize">{job.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button size="sm" variant="ghost" onClick={() => router.visit(`/recruitment/jobs/${job.id}/applications`)}>
                                                    <Eye className="w-3.5 h-3.5 mr-1" /> View
                                                </Button>
                                                {job.status === 'draft' && (
                                                    <Button size="sm" variant="outline" onClick={() => router.post(`/recruitment/jobs/${job.id}/publish`)}>
                                                        <Play className="w-3.5 h-3.5 mr-1" /> Publish
                                                    </Button>
                                                )}
                                                {job.status === 'open' && (
                                                    <Button size="sm" variant="outline" onClick={() => router.post(`/recruitment/jobs/${job.id}/close`)}>
                                                        <Lock className="w-3.5 h-3.5 mr-1" /> Close
                                                    </Button>
                                                )}
                                                <ConfirmDialog
                                                    title="Delete Job Posting"
                                                    description="This will delete the job and all its applications."
                                                    onConfirm={() => router.delete(`/recruitment/jobs/${job.id}`)}
                                                >
                                                    <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </ConfirmDialog>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Post a New Job</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="col-span-2">
                                <label className="text-sm font-medium">Job Title</label>
                                <Input className="mt-1" placeholder="e.g. Senior Software Engineer" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Department</label>
                                <select value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="">No department</option>
                                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium">Location</label>
                                <Input className="mt-1" placeholder="e.g. Mumbai / Remote" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Employment Type</label>
                                <select value={form.employment_type} onChange={e => setForm(f => ({ ...f, employment_type: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="full_time">Full Time</option>
                                    <option value="part_time">Part Time</option>
                                    <option value="contract">Contract</option>
                                    <option value="intern">Intern</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium">No. of Positions</label>
                                <Input className="mt-1" type="number" min="1" value={form.positions} onChange={e => setForm(f => ({ ...f, positions: e.target.value }))} required />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Min Salary (₹)</label>
                                <Input className="mt-1" type="number" placeholder="0" value={form.salary_min} onChange={e => setForm(f => ({ ...f, salary_min: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Max Salary (₹)</label>
                                <Input className="mt-1" type="number" placeholder="0" value={form.salary_max} onChange={e => setForm(f => ({ ...f, salary_max: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Application Deadline</label>
                                <div className="mt-1">
                                    <DatePicker value={form.deadline} onChange={v => setForm(f => ({ ...f, deadline: v }))} />
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Job Description</label>
                            <textarea className="mt-1 w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring" placeholder="Describe the role, responsibilities, and team..." value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Requirements</label>
                            <textarea className="mt-1 w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring" placeholder="Skills, experience, qualifications..." value={form.requirements} onChange={e => setForm(f => ({ ...f, requirements: e.target.value }))} />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button type="submit">Save as Draft</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    )
}
