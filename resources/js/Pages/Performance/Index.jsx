import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DatePicker } from '@/components/ui/date-picker'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { formatDate } from '@/lib/utils'
import {
    Star, Target, Users, CheckCircle2, Clock, Plus, Play,
    Lock, Trash2, BarChart3, Eye,
} from 'lucide-react'

const cycleStatusVariant = { draft: 'secondary', active: 'success', closed: 'outline' }
const cycleTypeLabel     = { annual: 'Annual', half_yearly: 'Half Yearly', quarterly: 'Quarterly' }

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

export default function PerformanceIndex({ cycles, stats }) {
    const list = cycles.data ?? []
    const [open, setOpen] = useState(false)
    const [form, setForm] = useState({ name: '', type: 'annual', start_date: '', end_date: '' })

    const submit = (e) => {
        e.preventDefault()
        router.post('/performance/cycles', form, { onSuccess: () => { setOpen(false); setForm({ name: '', type: 'annual', start_date: '', end_date: '' }) } })
    }

    return (
        <AppLayout>
            <Head title="Performance Management" />
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Performance Management</h1>
                        <p className="text-muted-foreground text-sm mt-1">Review cycles, goals, and ratings</p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => router.visit('/performance/goals')}>
                            <Target className="w-4 h-4 mr-2" /> Goals
                        </Button>
                        <Button onClick={() => setOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" /> New Cycle
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
                    <StatCard icon={BarChart3} label="Total Cycles"    value={stats.total_cycles}  />
                    <StatCard icon={Play}      label="Active"          value={stats.active_cycles}  color="text-green-600"  bg="bg-green-100 dark:bg-green-900/30" />
                    <StatCard icon={Users}     label="Total Reviews"   value={stats.total_reviews}  color="text-blue-600"   bg="bg-blue-100 dark:bg-blue-900/30" />
                    <StatCard icon={CheckCircle2} label="Completed"    value={stats.completed}      color="text-emerald-600" bg="bg-emerald-100 dark:bg-emerald-900/30" />
                    <StatCard icon={Clock}     label="Pending"         value={stats.pending}        color="text-amber-600"  bg="bg-amber-100 dark:bg-amber-900/30" />
                    <StatCard icon={Star}      label="Avg Rating"      value={stats.avg_rating ?? '—'} color="text-yellow-600" bg="bg-yellow-100 dark:bg-yellow-900/30" />
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Review Cycles</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Period</TableHead>
                                    <TableHead>Reviews</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {list.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                                            <BarChart3 className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            No review cycles yet
                                        </TableCell>
                                    </TableRow>
                                ) : list.map(c => (
                                    <TableRow key={c.id}>
                                        <TableCell className="font-medium">{c.name}</TableCell>
                                        <TableCell>{cycleTypeLabel[c.type] ?? c.type}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                            {formatDate(c.start_date)} – {formatDate(c.end_date)}
                                        </TableCell>
                                        <TableCell>{c.reviews_count ?? 0}</TableCell>
                                        <TableCell>
                                            <Badge variant={cycleStatusVariant[c.status] ?? 'secondary'} className="capitalize">
                                                {c.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                {c.status === 'draft' && (
                                                    <Button size="sm" variant="outline" onClick={() => router.post(`/performance/cycles/${c.id}/activate`)}>
                                                        <Play className="w-3.5 h-3.5 mr-1" /> Activate
                                                    </Button>
                                                )}
                                                {c.status === 'active' && (
                                                    <>
                                                        <Button size="sm" variant="ghost" onClick={() => router.visit(`/performance/cycles/${c.id}/reviews`)}>
                                                            <Eye className="w-3.5 h-3.5 mr-1" /> Reviews
                                                        </Button>
                                                        <Button size="sm" variant="outline" onClick={() => router.post(`/performance/cycles/${c.id}/close`)}>
                                                            <Lock className="w-3.5 h-3.5 mr-1" /> Close
                                                        </Button>
                                                    </>
                                                )}
                                                {c.status === 'closed' && (
                                                    <Button size="sm" variant="ghost" onClick={() => router.visit(`/performance/cycles/${c.id}/reviews`)}>
                                                        <Eye className="w-3.5 h-3.5 mr-1" /> View
                                                    </Button>
                                                )}
                                                <ConfirmDialog
                                                    title="Delete Cycle"
                                                    description="This will permanently delete the cycle and all its reviews."
                                                    onConfirm={() => router.delete(`/performance/cycles/${c.id}`)}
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>New Review Cycle</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Cycle Name</label>
                            <Input className="mt-1" placeholder="e.g. Annual Review 2026" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Type</label>
                            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                <option value="annual">Annual</option>
                                <option value="half_yearly">Half Yearly</option>
                                <option value="quarterly">Quarterly</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-sm font-medium">Start Date</label>
                                <div className="mt-1">
                                    <DatePicker value={form.start_date} onChange={v => setForm(f => ({ ...f, start_date: v }))} />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium">End Date</label>
                                <div className="mt-1">
                                    <DatePicker value={form.end_date} onChange={v => setForm(f => ({ ...f, end_date: v }))} />
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button type="submit">Create Cycle</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    )
}
