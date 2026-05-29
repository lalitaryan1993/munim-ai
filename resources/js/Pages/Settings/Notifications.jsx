import { useState } from 'react'
import { Head, useForm, router } from '@inertiajs/react'
import AppLayout from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Bell, Mail, Send, AlertCircle } from 'lucide-react'

const notifGroups = [
    {
        title: 'Invoices & Payments',
        items: [
            { key: 'invoice_created',  label: 'Invoice Created',    desc: 'When a new invoice is created' },
            { key: 'invoice_overdue',  label: 'Invoice Overdue',    desc: 'When payment deadline is passed' },
            { key: 'payment_received', label: 'Payment Received',   desc: 'When a payment is recorded' },
        ],
    },
    {
        title: 'Expenses',
        items: [
            { key: 'expense_submitted', label: 'Expense Submitted', desc: 'When an employee submits an expense' },
            { key: 'expense_approved',  label: 'Expense Approved / Rejected', desc: 'When an expense decision is made' },
        ],
    },
    {
        title: 'Payroll',
        items: [
            { key: 'payroll_processed', label: 'Payroll Processed', desc: 'When a payroll run is completed' },
            { key: 'payslip_generated', label: 'Payslip Generated', desc: 'When a payslip is ready for download' },
        ],
    },
    {
        title: 'Budget',
        items: [
            { key: 'budget_exceeded', label: 'Budget Exceeded', desc: 'When spending crosses a budget limit' },
            { key: 'budget_approved', label: 'Budget Approved',  desc: 'When a budget is approved' },
        ],
    },
]

export default function SettingsNotifications({ company, mailConfigured }) {
    const settings = company?.notification_settings ?? {}
    const allKeys = notifGroups.flatMap(g => g.items.map(i => i.key))

    const { data, setData, put, processing } = useForm(
        allKeys.reduce((acc, key) => {
            acc[key] = settings[key] ?? true
            return acc
        }, { notification_email: settings.notification_email ?? (company?.email ?? '') })
    )

    const [testEmail, setTestEmail]       = useState(settings.notification_email ?? (company?.email ?? ''))
    const [testLoading, setTestLoading]   = useState(false)

    const submit = (e) => {
        e.preventDefault()
        put('/settings/notifications')
    }

    const sendTest = () => {
        if (!testEmail) return
        setTestLoading(true)
        router.post('/settings/notifications/test-email', { email: testEmail }, {
            onFinish: () => setTestLoading(false),
        })
    }

    return (
        <AppLayout>
            <Head title="Notification Settings" />
            <div className="space-y-6 max-w-2xl">
                <div>
                    <h1 className="text-2xl font-bold">Notification Settings</h1>
                    <p className="text-muted-foreground text-sm mt-1">Configure which events trigger email notifications</p>
                </div>

                {/* Email configuration */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-base">
                            <Mail className="w-4 h-4 text-muted-foreground" /> Email Delivery
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {!mailConfigured && (
                            <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-3 text-sm text-amber-800 dark:text-amber-300">
                                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                <span>
                                    SMTP is set to <strong>log</strong> mode — emails are written to <code>storage/logs</code> instead of being sent. Configure SMTP in <strong>Settings → Integrations</strong> to send real emails.
                                </span>
                            </div>
                        )}
                        <div>
                            <label className="text-sm font-medium">Notification Email Address</label>
                            <p className="text-xs text-muted-foreground mb-1.5">All notification emails will be sent to this address</p>
                            <Input
                                type="email"
                                placeholder="notifications@yourcompany.com"
                                value={data.notification_email}
                                onChange={e => { setData('notification_email', e.target.value); setTestEmail(e.target.value) }}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Input
                                type="email"
                                placeholder="Send test to..."
                                value={testEmail}
                                onChange={e => setTestEmail(e.target.value)}
                                className="max-w-xs"
                            />
                            <Button variant="outline" size="sm" onClick={sendTest} loading={testLoading} disabled={!testEmail}>
                                <Send className="w-3.5 h-3.5 mr-1.5" /> Send Test Email
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Toggle groups */}
                <form onSubmit={submit} className="space-y-4">
                    {notifGroups.map(group => (
                        <Card key={group.title}>
                            <CardHeader className="pb-3">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <Bell className="w-4 h-4 text-muted-foreground" />
                                    {group.title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {group.items.map(item => (
                                    <div key={item.key} className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium">{item.label}</p>
                                            <p className="text-xs text-muted-foreground">{item.desc}</p>
                                        </div>
                                        <Switch
                                            checked={!!data[item.key]}
                                            onCheckedChange={v => setData(item.key, v)}
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    ))}
                    <div className="flex justify-end">
                        <Button type="submit" loading={processing}>Save Preferences</Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    )
}
