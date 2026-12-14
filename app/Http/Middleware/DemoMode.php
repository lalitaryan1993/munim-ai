<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Public demo (APP_DEMO=true): anyone can sign in with the demo accounts, so
 * - AI calls are switched off (they would spend the owner's API credits),
 * - account, security and system settings are read-only,
 * - everything else (invoices, payroll, expenses...) works and is wiped every night.
 */
class DemoMode
{
    public const MESSAGE = 'This is a public demo, so this action is turned off. The demo data resets every night.';

    public const AI_MESSAGE = 'The AI assistant is turned off in the public demo, because every answer costs API credits. Install Munim AI on your own server with your own API key to use it.';

    /** Paths where only reading is allowed in the demo. */
    private const READ_ONLY = [
        'settings', 'settings/*', 'companies', 'companies/*', 'profile', 'profile/*',
        'register', 'forgot-password', 'reset-password*', 'two-factor*',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        if (! config('app.demo')) {
            return $next($request);
        }

        if ($request->is('ai/*') && ! $request->isMethod('GET')) {
            return response()->json([
                'reply' => self::AI_MESSAGE,
                'analysis' => self::AI_MESSAGE,
                'forecast' => self::AI_MESSAGE,
                'error' => self::AI_MESSAGE,
                'tokens' => 0,
            ]);
        }

        if ($request->is('settings/backup/download/*')) {
            return redirect()->back()->with('error', self::MESSAGE);
        }

        if (! $request->isMethod('GET') && ! $request->isMethod('HEAD') && $request->is(...self::READ_ONLY)) {
            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json(['message' => self::MESSAGE], 403);
            }

            return redirect()->back()->with('error', self::MESSAGE);
        }

        return $next($request);
    }
}
