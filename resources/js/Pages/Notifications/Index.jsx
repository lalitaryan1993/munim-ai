import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

const TYPE_META = {
    info:    { icon: Info,          color: 'text-blue-500',   bg: 'bg-blue-100 dark:bg-blue-900/30' },
    success: { icon: CheckCircle2,  color: 'text-green-500',  bg: 'bg-green-100 dark:bg-green-900/30' },
    warning: { icon: AlertTriangle, color: 'text-amber-500',  bg: 'bg-amber-100 dark:bg-amber-900/30' },
    error:   { icon: XCircle,       color: 'text-red-500',    bg: 'bg-red-100 dark:bg-red-900/30' },
}

function timeAgo(dateStr) {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const diff = Math.floor((Date.now() - d.getTime()) / 1000)
    if (diff < 60)   return 'just now'
    if (diff < 3600) return Math.floor(diff / 60) + 'm ago'
    if (diff < 86400) return Math.floor(diff / 3600) + 'h ago'
    return Math.floor(diff / 86400) + 'd ago'
}

export default function NotificationsIndex({ items, counts, filters }) {
    const list   = items.data ?? []
    const filter = filters.filter ?? 'all'

    const applyFilter = (val) =>
        router.get('/notifications', { filter: val }, { preserveState: true })

    return (
        <AppLayout>
            <Head title="Notifications" />
            <div className="space-y-6 max-w-2xl">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Notifications</h1>
                        <p className="text-muted-foreground text-sm mt-1">
                            {counts.unread > 0 ? `${counts.unread} unread · ` : ''}{counts.total} total
                        </p>
                    </div>
                    {counts.unread > 0 && (
                        <Button variant="outline" size="sm" onClick={() => router.post('/notifications/mark-all-read')}>
                            <CheckCheck className="w-3.5 h-3.5 mr-1.5" /> Mark all read
                        </Button>
                    )}
                </div>

                {/* Filter tabs */}
                <div className="flex gap-1 border-b">
                    {[
                        { key: 'all',    label: 'All',    count: counts.total },
                        { key: 'unread', label: 'Unread', count: counts.unread },
                        { key: 'read',   label: 'Read',   count: counts.total - counts.unread },
                    ].map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => applyFilter(tab.key)}
                            className={cn(
                                'flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors',
                                filter === tab.key
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            )}
                        >
                            {tab.label}
                            {tab.count > 0 && (
                                <Badge variant={tab.key === 'unread' ? 'destructive' : 'secondary'} className="text-xs h-4 px-1.5">
                                    {tab.count}
                                </Badge>
                            )}
                        </button>
                    ))}
                </div>

                {/* List */}
                {list.length === 0 ? (
                    <Card>
                        <CardContent className="py-16 text-center text-muted-foreground">
                            <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                            <p className="font-medium">No notifications</p>
                            <p className="text-sm mt-1">You're all caught up!</p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-2">
                        {list.map(n => {
                            const meta = TYPE_META[n.type] ?? TYPE_META.info
                            const Icon = meta.icon
                            const isUnread = !n.read_at

                            return (
                                <div
                                    key={n.id}
                                    className={cn(
                                        'flex gap-3 rounded-lg border p-4 transition-colors',
                                        isUnread ? 'bg-primary/5 border-primary/20' : 'bg-background'
                                    )}
                                >
                                    <div className={cn('h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5', meta.bg)}>
                                        <Icon className={cn('w-4 h-4', meta.color)} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <p className={cn('text-sm', isUnread ? 'font-semibold' : 'font-medium')}>{n.title}</p>
                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                    <Clock className="w-3 h-3" /> {timeAgo(n.created_at)}
                                                </span>
                                                {isUnread && (
                                                    <button
                                                        onClick={() => router.post(`/notifications/${n.id}/read`)}
                                                        className="text-xs text-primary hover:underline"
                                                    >
                                                        Mark read
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <p className="text-sm text-muted-foreground mt-0.5">{n.message}</p>
                                        {n.module && (
                                            <Badge variant="outline" className="mt-1.5 text-xs capitalize">{n.module}</Badge>
                                        )}
                                        {n.action_url && n.action_label && (
                                            <a href={n.action_url} className="inline-block mt-2 text-xs font-medium text-primary hover:underline">
                                                {n.action_label} →
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}

                {/* Pagination */}
                {items.last_page > 1 && (
                    <div className="flex justify-center gap-2 pt-2">
                        {items.links?.filter(l => l.url).map((link, i) => (
                            <button
                                key={i}
                                onClick={() => router.get(link.url)}
                                className={cn(
                                    'px-3 py-1 rounded text-sm border',
                                    link.active ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'
                                )}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    )
}
