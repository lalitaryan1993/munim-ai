<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f4f5; margin: 0; padding: 40px 20px; }
        .card { background: #fff; border-radius: 8px; max-width: 520px; margin: 0 auto; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
        h1 { font-size: 20px; color: #18181b; margin: 0 0 8px; }
        p { color: #52525b; font-size: 14px; line-height: 1.6; margin: 0 0 16px; }
        .badge { display: inline-block; background: #22c55e; color: #fff; font-size: 12px; padding: 2px 10px; border-radius: 999px; font-weight: 600; }
        .footer { text-align: center; font-size: 12px; color: #a1a1aa; margin-top: 32px; }
    </style>
</head>
<body>
    <div class="card">
        <p class="badge">✓ Test Successful</p>
        <h1 style="margin-top:16px;">Notification email is working</h1>
        <p>This is a test email from <strong>{{ $companyName }}</strong> via Munim AI.</p>
        <p>Your email notifications are correctly configured. You will receive alerts for the events you have enabled in your Notification Settings.</p>
        <div class="footer">Munim AI · Financial Management System</div>
    </div>
</body>
</html>
