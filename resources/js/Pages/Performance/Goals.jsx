import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { DatePicker } from '@/components/ui/date-picker'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { formatDate } from '@/lib/utils'
import { Target, Plus, Pencil, Trash2, ChevronLeft } from 'lucide-react'

const statusVariant = { in_progress: 'warning', completed: 'success', missed: 'destructive' }

const emptyForm = { employee_id: '', cycle_id: '', title: '', description: '', weight: '', target: '', due_date: '' }

export default function PerformanceGoals({ goals, employees, cycles, filters }) {
    const list = goals.data ?? []
    const [open, setOpen] = useState(false)
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState(emptyForm)

    const openCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true) }
    const openEdit   = (g)  => {
        setEditing(g)
        setForm({ employee_id: g.employee_id, cycle_id: g.cycle_id ?? '', title: g.title, description: g.description ?? '', weight: g.weight ?? '', target: g.target ?? '', due_date: g.due_date ?? '' })
        setOpen(true)
    }

    const submit = (e) => {
        e.preventDefault()
        if (editing) {
            router.put(`/performance/goals/${editing.id}`, form, { onSuccess: () => setOpen(false) })
        } else {
            router.post('/performance/goals', form, { onSuccess: () => setOpen(false) })
        }
    }

    const applyFilter = (next) => {
        router.get('/performance/goals', { ...filters, ...next }, { preserveState: true })
    }

    return (
        <AppLayout>
            <Head title="Performance Goals" />
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={() => router.visit('/performance')} className="text-muted-foreground hover:text-foreground">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold flex items-center gap-2">
                                <Target className="w-6 h-6 text-primary" /> Goals
                            </h1>
                            <p className="text-muted-foreground text-sm mt-0.5">{goals.total ?? 0} goals</p>
                        </div>
                    </div>
                    <Button onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-2" /> Add Goal
                    </Button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3">
                    <select
                        defaultValue={filters.employee_id ?? ''}
                        onChange={e => applyFilter({ employee_id: e.target.value })}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm min-w-[180px]"
                    >
                        <option value="">All Employees</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
                    </select>
                    <select
                        defaultValue={filters.status ?? ''}
                        onChange={e => applyFilter({ status: e.target.value })}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm min-w-[160px]"
                    >
                        <option value="">All Statuses</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="missed">Missed</option>
                    </select>
                </div>

                <Card>
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Goal</TableHead>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Cycle</TableHead>
                                    <TableHead>Weight</TableHead>
                                    <TableHead>Target</TableHead>
                                    <TableHead>Achieved</TableHead>
                                    <TableHead>Due</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {list.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={9} className="text-center py-12 text-muted-foreground">
                                            <Target className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                            No goals found
                                        </TableCell>
                                    </TableRow>
                                ) : list.map(g => (
                                    <TableRow key={g.id}>
                                        <TableCell>
                                            <p className="font-medium text-sm">{g.title}</p>
                                            {g.description && <p className="text-xs text-muted-foreground truncate max-w-[200px]">{g.description}</p>}
                                        </TableCell>
                                        <TableCell className="text-sm">{g.employee?.first_name} {g.employee?.last_name}</TableCell>
                                        <TableCell className="text-sm text-muted-foreground">{g.cycle?.name ?? '—'}</TableCell>
                                        <TableCell className="text-sm">{g.weight ? `${g.weight}%` : '—'}</TableCell>
                                        <TableCell className="text-sm">{g.target ?? '—'}</TableCell>
                                        <TableCell className="text-sm">{g.achieved ?? '—'}</TableCell>
                                        <TableCell className="text-sm">{g.due_date ? formatDate(g.due_date) : '—'}</TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant[g.status] ?? 'secondary'} className="text-xs capitalize">
                                                {g.status?.replace('_', ' ')}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button size="sm" variant="ghost" onClick={() => openEdit(g)}>
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Button>
                                                <ConfirmDialog
                                                    title="Delete Goal"
                                                    description="This goal will be permanently deleted."
                                                    onConfirm={() => router.delete(`/performance/goals/${g.id}`)}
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
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit Goal' : 'Add Goal'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        {!editing && (
                            <div>
                                <label className="text-sm font-medium">Employee</label>
                                <select value={form.employee_id} onChange={e => setForm(f => ({ ...f, employee_id: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm" required>
                                    <option value="">Select employee</option>
                                    {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
                                </select>
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-medium">Review Cycle (optional)</label>
                            <select value={form.cycle_id} onChange={e => setForm(f => ({ ...f, cycle_id: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                <option value="">No specific cycle</option>
                                {cycles.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Goal Title</label>
                            <Input className="mt-1" placeholder="e.g. Improve customer satisfaction score" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Description</label>
                            <textarea className="mt-1 w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="text-sm font-medium">Weight %</label>
                                <Input className="mt-1" type="number" min="0" max="100" placeholder="0" value={form.weight} onChange={e => setForm(f => ({ ...f, weight: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Target</label>
                                <Input className="mt-1" placeholder="e.g. 4.5/5.0" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))} />
                            </div>
                            <div>
                                <label className="text-sm font-medium">Due Date</label>
                                <div className="mt-1">
                                    <DatePicker value={form.due_date} onChange={v => setForm(f => ({ ...f, due_date: v }))} />
                                </div>
                            </div>
                        </div>
                        {editing && (
                            <div>
                                <label className="text-sm font-medium">Status</label>
                                <select value={form.status ?? 'in_progress'} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="missed">Missed</option>
                                </select>
                            </div>
                        )}
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button type="submit">{editing ? 'Save Changes' : 'Add Goal'}</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    )
}
