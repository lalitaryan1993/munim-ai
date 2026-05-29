import { useState } from 'react'
import { Head, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Database, Download, Shield, Clock, HardDrive, RefreshCw } from 'lucide-react'

function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

export default function SettingsBackup({ company, backups = [] }) {
    const [loading, setLoading] = useState(false)

    const runBackup = () => {
        setLoading(true)
        router.post('/settings/backup/run', {}, {
            onFinish: () => setLoading(false),
        })
    }

    return (
        <AppLayout>
            <Head title="Backup & Restore" />
            <div className="space-y-6 max-w-3xl">
                <div>
                    <h1 className="text-2xl font-bold">Backup & Restore</h1>
                    <p className="text-muted-foreground text-sm mt-1">Create and download SQL dumps of your database</p>
                </div>

                {/* Action card */}
                <Card>
                    <CardHeader><CardTitle>Manual Backup</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Creates a full SQL dump of the <strong>{company?.name ?? 'company'}</strong> database using mysqldump and saves it to server storage. The file can be downloaded immediately.
                        </p>
                        <Button onClick={runBackup} loading={loading} className="gap-2">
                            <Database className="w-4 h-4" />
                            {loading ? 'Creating backup…' : 'Create Backup Now'}
                        </Button>
                    </CardContent>
                </Card>

                {/* Info cards */}
                <div className="grid grid-cols-3 gap-4">
                    <Card>
                        <CardContent className="p-5 space-y-2">
                            <HardDrive className="w-6 h-6 text-blue-500" />
                            <div className="font-medium text-sm">SQL Dump</div>
                            <p className="text-xs text-muted-foreground">Full mysqldump — tables, data, and structure</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-5 space-y-2">
                            <Shield className="w-6 h-6 text-green-500" />
                            <div className="font-medium text-sm">Server Storage</div>
                            <p className="text-xs text-muted-foreground">Stored in <code>storage/app/backups/</code></p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-5 space-y-2">
                            <Download className="w-6 h-6 text-purple-500" />
                            <div className="font-medium text-sm">Download</div>
                            <p className="text-xs text-muted-foreground">Download any backup as a .sql file</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Backup list */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Backup Files</CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => router.reload()}>
                                <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {backups.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground text-sm">
                                <Database className="w-10 h-10 mx-auto mb-2 opacity-30" />
                                No backups yet. Click "Create Backup Now" above.
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Filename</TableHead>
                                        <TableHead>Created</TableHead>
                                        <TableHead>Size</TableHead>
                                        <TableHead className="text-right">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {backups.map(b => (
                                        <TableRow key={b.name}>
                                            <TableCell className="font-mono text-sm">{b.name}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">
                                                {new Date(b.created_at).toLocaleString('en-IN')}
                                            </TableCell>
                                            <TableCell className="text-sm">{formatBytes(b.size)}</TableCell>
                                            <TableCell className="text-right">
                                                <a
                                                    href={`/settings/backup/download/${b.name}`}
                                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                                                >
                                                    <Download className="w-3.5 h-3.5" /> Download
                                                </a>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    )
}
