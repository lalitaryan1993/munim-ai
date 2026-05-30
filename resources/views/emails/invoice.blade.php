<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f4f5; margin: 0; padding: 40px 20px; color: #18181b; }
        .card { background: #fff; border-radius: 8px; max-width: 560px; margin: 0 auto; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
        .header { background: #18181b; color: #fff; padding: 28px 32px; }
        .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
        .header p  { margin: 4px 0 0; font-size: 14px; opacity: .7; }
        .body { padding: 28px 32px; }
        .meta { display: flex; gap: 24px; margin-bottom: 24px; }
        .meta-item .label { font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #71717a; }
        .meta-item .value { font-size: 15px; font-weight: 600; margin-top: 2px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th { text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; color: #71717a; padding: 6px 8px; border-bottom: 2px solid #f4f4f5; }
        td { padding: 10px 8px; font-size: 13px; border-bottom: 1px solid #f4f4f5; }
        td.right { text-align: right; }
        .total-row td { font-weight: 700; font-size: 14px; border-top: 2px solid #18181b; border-bottom: none; }
        .note { margin-top: 20px; padding: 12px 16px; background: #f4f4f5; border-radius: 6px; font-size: 13px; color: #52525b; }
        .footer { padding: 20px 32px; font-size: 12px; color: #a1a1aa; text-align: center; border-top: 1px solid #f4f4f5; }
        .btn { display: inline-block; margin-top: 20px; background: #18181b; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-size: 14px; font-weight: 600; }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <h1>{{ $company->name }}</h1>
            <p>Invoice #{{ $invoice->invoice_number }}</p>
        </div>
        <div class="body">
            <p style="margin:0 0 20px; font-size:14px; color:#52525b;">
                Dear {{ $invoice->party?->name ?? 'Customer' }},<br><br>
                Please find attached your invoice from <strong>{{ $company->name }}</strong>.
                A PDF copy is attached to this email for your records.
            </p>

            <div class="meta">
                <div class="meta-item">
                    <div class="label">Invoice Date</div>
                    <div class="value">{{ \Carbon\Carbon::parse($invoice->invoice_date)->format('d M Y') }}</div>
                </div>
                @if($invoice->due_date)
                <div class="meta-item">
                    <div class="label">Due Date</div>
                    <div class="value" style="color:#dc2626;">{{ \Carbon\Carbon::parse($invoice->due_date)->format('d M Y') }}</div>
                </div>
                @endif
                <div class="meta-item">
                    <div class="label">Amount Due</div>
                    <div class="value">{{ $invoice->currency }} {{ number_format($invoice->total_amount, 2) }}</div>
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="right">Qty</th>
                        <th class="right">Rate</th>
                        <th class="right">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($invoice->items as $item)
                    <tr>
                        <td>{{ $item->description }}</td>
                        <td class="right">{{ $item->quantity }}</td>
                        <td class="right">{{ number_format($item->unit_price, 2) }}</td>
                        <td class="right">{{ number_format($item->amount, 2) }}</td>
                    </tr>
                    @endforeach
                    <tr class="total-row">
                        <td colspan="3">Total</td>
                        <td class="right">{{ $invoice->currency }} {{ number_format($invoice->total_amount, 2) }}</td>
                    </tr>
                </tbody>
            </table>

            @if($invoice->customer_notes)
            <div class="note">{{ $invoice->customer_notes }}</div>
            @endif

            @if($company->bank_name ?? false)
            <div class="note" style="margin-top:12px;">
                <strong>Payment Details</strong><br>
                Bank: {{ $company->bank_name }}<br>
                Account: {{ $company->bank_account_number }}<br>
                IFSC: {{ $company->bank_ifsc }}
            </div>
            @endif
        </div>
        <div class="footer">
            {{ $company->name }}
            @if($company->email) · {{ $company->email }}@endif
            @if($company->phone) · {{ $company->phone }}@endif
        </div>
    </div>
</body>
</html>
