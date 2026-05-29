import { useState } from 'react'
import { Head, Link, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import { Star, ChevronLeft, MessageSquare } from 'lucide-react'

const statusVariant = {
    pending: 'secondary', self_submitted: 'warning',
    manager_reviewed: 'outline', completed: 'success',
}
const statusLabel = {
    pending: 'Pending', self_submitted: 'Self Submitted',
    manager_reviewed: 'Manager Reviewed', completed: 'Completed',
}

function StarRating({ value, onChange, readonly = false }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(s => (
                <button
                    key={s}
                    type="button"
                    disabled={readonly}
                    onClick={() => onChange?.(s)}
                    className={`transition-colors ${readonly ? 'cursor-default' : 'hover:text-yellow-500'} ${(value ?? 0) >= s ? 'text-yellow-500' : 'text-muted-foreground/30'}`}
                >
                    <Star className="w-5 h-5 fill-current" />
                </button>
            ))}
            {value ? <span className="text-sm font-medium ml-1 mt-0.5">{value}/5</span> : null}
        </div>
    )
}

export default function PerformanceReviews({ cycle, reviews, filters }) {
    const list = reviews.data ?? []
    const [selected, setSelected] = useState(null)
    const [mode, setMode] = useState(null) // 'self' | 'manager'
    const [form, setForm] = useState({})

    const openReview = (review, m) => {
        setSelected(review)
        setMode(m)
        setForm(m === 'self'
            ? { self_rating: review.self_rating ?? 0, self_comments: review.self_comments ?? '' }
            : { manager_rating: review.manager_rating ?? 0, manager_comments: review.manager_comments ?? '', final_rating: review.final_rating ?? 0 }
        )
    }

    const submit = (e) => {
        e.preventDefault()
        const url = mode === 'self'
            ? `/performance/reviews/${selected.id}/self`
            : `/performance/reviews/${selected.id}/manager`
        router.post(url, form, { onSuccess: () => setSelected(null) })
    }

    return (
        <AppLayout>
            <Head title={`Reviews — ${cycle.name}`} />
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <Link href="/performance" className="text-muted-foreground hover:text-foreground">
                        <ChevronLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold">{cycle.name}</h1>
                        <p className="text-sm text-muted-foreground capitalize">{cycle.type?.replace('_', ' ')} review · {cycle.status}</p>
                    </div>
                </div>

                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Employee</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Self Rating</TableHead>
                                    <TableHead>Manager Rating</TableHead>
                                    <TableHead>Final Rating</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {list.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">No reviews found</TableCell>
                                    </TableRow>
                                ) : list.map(r => (
                                    <TableRow key={r.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Avatar className="w-7 h-7">
                                                    <AvatarFallback className="text-xs">{getInitials(`${r.employee?.first_name} ${r.employee?.last_name}`)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-sm font-medium">{r.employee?.first_name} {r.employee?.last_name}</p>
                                                    <p className="text-xs text-muted-foreground font-mono">{r.employee?.employee_code}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-sm">{r.employee?.department?.name ?? '—'}</TableCell>
                                        <TableCell>
                                            {r.self_rating ? <StarRating value={parseFloat(r.self_rating)} readonly /> : <span className="text-muted-foreground text-xs">Not submitted</span>}
                                        </TableCell>
                                        <TableCell>
                                            {r.manager_rating ? <StarRating value={parseFloat(r.manager_rating)} readonly /> : <span className="text-muted-foreground text-xs">—</span>}
                                        </TableCell>
                                        <TableCell>
                                            {r.final_rating ? <StarRating value={parseFloat(r.final_rating)} readonly /> : <span className="text-muted-foreground text-xs">—</span>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={statusVariant[r.status] ?? 'secondary'} className="text-xs">
                                                {statusLabel[r.status] ?? r.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                {cycle.status === 'active' && r.status === 'pending' && (
                                                    <Button size="sm" variant="outline" onClick={() => openReview(r, 'self')}>
                                                        <MessageSquare className="w-3.5 h-3.5 mr-1" /> Self Review
                                                    </Button>
                                                )}
                                                {cycle.status === 'active' && r.status === 'self_submitted' && (
                                                    <Button size="sm" variant="outline" onClick={() => openReview(r, 'manager')}>
                                                        <Star className="w-3.5 h-3.5 mr-1" /> Manager Review
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{mode === 'self' ? 'Self Review' : 'Manager Review'} — {selected?.employee?.first_name} {selected?.employee?.last_name}</DialogTitle>
                    </DialogHeader>
                    {selected && (
                        <form onSubmit={submit} className="space-y-4">
                            {mode === 'self' ? (
                                <>
                                    <div>
                                        <label className="text-sm font-medium">Self Rating</label>
                                        <div className="mt-2">
                                            <StarRating value={form.self_rating} onChange={v => setForm(f => ({ ...f, self_rating: v }))} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">Comments</label>
                                        <textarea
                                            className="mt-1 w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                                            placeholder="Describe your achievements and areas of improvement..."
                                            value={form.self_comments}
                                            onChange={e => setForm(f => ({ ...f, self_comments: e.target.value }))}
                                            required
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    {selected.self_rating && (
                                        <div className="rounded-lg bg-muted p-3">
                                            <p className="text-xs text-muted-foreground mb-1">Employee self-assessment</p>
                                            <StarRating value={parseFloat(selected.self_rating)} readonly />
                                            <p className="text-sm mt-2">{selected.self_comments}</p>
                                        </div>
                                    )}
                                    <div>
                                        <label className="text-sm font-medium">Manager Rating</label>
                                        <div className="mt-2">
                                            <StarRating value={form.manager_rating} onChange={v => setForm(f => ({ ...f, manager_rating: v }))} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">Final Rating</label>
                                        <div className="mt-2">
                                            <StarRating value={form.final_rating} onChange={v => setForm(f => ({ ...f, final_rating: v }))} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium">Manager Comments</label>
                                        <textarea
                                            className="mt-1 w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                                            placeholder="Provide feedback and guidance..."
                                            value={form.manager_comments}
                                            onChange={e => setForm(f => ({ ...f, manager_comments: e.target.value }))}
                                            required
                                        />
                                    </div>
                                </>
                            )}
                            <div className="flex justify-end gap-2 pt-2">
                                <Button type="button" variant="outline" onClick={() => setSelected(null)}>Cancel</Button>
                                <Button type="submit">Submit</Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>
        </AppLayout>
    )
}
