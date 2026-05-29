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
import { ArrowLeft, Plus, UserCheck, Clock, Users, XCircle, CheckCircle2, Briefcase } from 'lucide-react'

const STATUSES = ['applied', 'screening', 'interview', 'offer', 'hired', 'rejected']
const STATUS_META = {
    applied:   { label: 'Applied',   variant: 'secondary', color: 'bg-slate-500' },
    screening: { label: 'Screening', variant: 'outline',   color: 'bg-blue-500' },
    interview: { label: 'Interview', variant: 'outline',   color: 'bg-amber-500' },
    offer:     { label: 'Offer',     variant: 'outline',   color: 'bg-purple-500' },
    hired:     { label: 'Hired',     variant: 'success',   color: 'bg-emerald-500' },
    rejected:  { label: 'Rejected',  variant: 'destructive', color: 'bg-red-500' },
}

const emptyAdd = { applicant_name: '', applicant_email: '', applicant_phone: '', cover_letter: '', source: '' }
const emptyEdit = { status: '', notes: '', offered_salary: '', interview_date: '' }

export default function Applications({ job, applications, pipeline, filters }) {
    const list = applications.data ?? []
    const [addOpen, setAddOpen]   = useState(false)
    const [editOpen, setEditOpen] = useState(false)
    const [selected, setSelected] = useState(null)
    const [addForm, setAddForm]   = useState(emptyAdd)
    const [editForm, setEditForm] = useState(emptyEdit)

    const openEdit = (app) => {
        setSelected(app)
        setEditForm({
            status:         app.status,
            notes:          app.notes ?? '',
            offered_salary: app.offered_salary ?? '',
            interview_date: app.interview_date ?? '',
        })
        setEditOpen(true)
    }

    const submitAdd = (e) => {
        e.preventDefault()
        router.post(`/recruitment/jobs/${job.id}/applications`, addForm, {
            onSuccess: () => { setAddOpen(false); setAddForm(emptyAdd) },
        })
    }

    const submitEdit = (e) => {
        e.preventDefault()
        router.put(`/recruitment/applications/${selected.id}`, editForm, {
            onSuccess: () => setEditOpen(false),
        })
    }

    const applyFilter = (val) => {
        router.get(`/recruitment/jobs/${job.id}/applications`, { status: val }, { preserveState: true })
    }

    const total = list.length === 0 ? Object.values(pipeline).reduce((s, v) => s + v, 0) : applications.total

    return (
        <AppLayout>
            <Head title={`Applications — ${job.title}`} />
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" onClick={() => router.visit('/recruitment/jobs')}>
                        <ArrowLeft className="w-4 h-4 mr-1" /> Jobs
                    </Button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-bold">{job.title}</h1>
                        <p className="text-muted-foreground text-sm mt-0.5">
                            {job.department?.name ?? 'No department'} · {job.location ?? 'Remote'} · {job.positions} position{job.positions !== 1 ? 's' : ''}
                            <Badge variant={job.status === 'open' ? 'success' : 'secondary'} className="ml-2 capitalize">{job.status}</Badge>
                        </p>
                    </div>
                    {job.status === 'open' && (
                        <Button onClick={() => setAddOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" /> Add Applicant
                        </Button>
                    )}
                </div>

                {/* Pipeline funnel */}
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {STATUSES.map(s => {
                        const meta  = STATUS_META[s]
                        const count = pipeline[s] ?? 0
                        return (
                            <button
                                key={s}
                                onClick={() => applyFilter(filters.status === s ? '' : s)}
                                className={`rounded-lg border p-3 text-left transition-colors ${filters.status === s ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'}`}
                            >
                                <div className={`h-1.5 rounded-full mb-2 ${meta.color}`} style={{ width: total ? `${Math.min(100, (count / total) * 100)}%` : '0%' }} />
                                <p className="text-lg font-bold tabular-nums">{count}</p>
                                <p className="text-xs text-muted-foreground">{meta.label}</p>
                            </button>
                        )
                    })}
                </div>

                {/* Applications table */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle>Applications</CardTitle>
                            <select value={filters.status ?? ''} onChange={e => applyFilter(e.target.value)} className="h-8 rounded-md border border-input bg-background px-2 text-sm min-w-[130px]">
                                <option value="">All Stages</option>
                                {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                            </select>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Applicant</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Source</TableHead>
                                    <TableHead>Applied</TableHead>
                                    <TableHead>Interview</TableHead>
                                    <TableHead>Offered</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {list.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                                            <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            No applications yet
                                        </TableCell>
                                    </TableRow>
                                ) : list.map(app => (
                                    <TableRow key={app.id}>
                                        <TableCell>
                                            <p className="font-medium">{app.applicant_name}</p>
                                            <p className="text-xs text-muted-foreground">{app.applicant_email}</p>
                                        </TableCell>
                                        <TableCell className="text-sm">{app.applicant_phone ?? '—'}</TableCell>
                                        <TableCell className="text-sm capitalize">{app.source ?? '—'}</TableCell>
                                        <TableCell className="text-sm">{app.applied_at ? formatDate(app.applied_at) : '—'}</TableCell>
                                        <TableCell className="text-sm">{app.interview_date ? formatDate(app.interview_date) : '—'}</TableCell>
                                        <TableCell className="text-sm">{app.offered_salary ? formatCurrency(app.offered_salary) : '—'}</TableCell>
                                        <TableCell>
                                            <Badge variant={STATUS_META[app.status]?.variant ?? 'secondary'}>
                                                {STATUS_META[app.status]?.label ?? app.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button size="sm" variant="outline" onClick={() => openEdit(app)}>
                                                Update
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            {/* Add applicant dialog */}
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader><DialogTitle>Add Applicant</DialogTitle></DialogHeader>
                    <form onSubmit={submitAdd} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Full Name</label>
                            <Input className="mt-1" placeholder="Applicant name" required value={addForm.applicant_name} onChange={e => setAddForm(f => ({ ...f, applicant_name: e.target.value }))} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Email</label>
                                <Input className="mt-1" type="email" required value={addForm.applicant_email} onChange={e => setAddForm(f => ({ ...f, applicant_email: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Phone</label>
                                <Input className="mt-1" value={addForm.applicant_phone} onChange={e => setAddForm(f => ({ ...f, applicant_phone: e.target.value }))} />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Source</label>
                            <select value={addForm.source} onChange={e => setAddForm(f => ({ ...f, source: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                <option value="">Select source</option>
                                <option value="linkedin">LinkedIn</option>
                                <option value="referral">Referral</option>
                                <option value="website">Company Website</option>
                                <option value="naukri">Naukri</option>
                                <option value="indeed">Indeed</option>
                                <option value="walk_in">Walk-in</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Cover Letter / Notes</label>
                            <textarea className="mt-1 w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring" value={addForm.cover_letter} onChange={e => setAddForm(f => ({ ...f, cover_letter: e.target.value }))} />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
                            <Button type="submit">Add Applicant</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Update application dialog */}
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Update — {selected?.applicant_name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitEdit} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Stage</label>
                            <select value={editForm.status} onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                {STATUSES.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium">Interview Date</label>
                                <div className="mt-1">
                                    <DatePicker value={editForm.interview_date} onChange={v => setEditForm(f => ({ ...f, interview_date: v }))} />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium">Offered Salary (₹)</label>
                                <Input className="mt-1" type="number" value={editForm.offered_salary} onChange={e => setEditForm(f => ({ ...f, offered_salary: e.target.value }))} />
                            </div>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Internal Notes</label>
                            <textarea className="mt-1 w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring" value={editForm.notes} onChange={e => setEditForm(f => ({ ...f, notes: e.target.value }))} />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
                            <Button type="submit">Save</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    )
}
