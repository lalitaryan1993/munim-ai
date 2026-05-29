<?php

namespace App\Http\Controllers\Notifications;

use App\Http\Controllers\Controller;
use App\Models\SystemNotification;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NotificationsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $notifications = SystemNotification::where('notifiable_id', $user->id)
            ->where('notifiable_type', \App\Models\User::class)
            ->when($request->filter === 'unread', fn ($q) => $q->whereNull('read_at'))
            ->when($request->filter === 'read',   fn ($q) => $q->whereNotNull('read_at'))
            ->latest()
            ->paginate(30)
            ->withQueryString();

        $counts = [
            'total'  => SystemNotification::where('notifiable_id', $user->id)->where('notifiable_type', \App\Models\User::class)->count(),
            'unread' => SystemNotification::where('notifiable_id', $user->id)->where('notifiable_type', \App\Models\User::class)->whereNull('read_at')->count(),
        ];

        return Inertia::render('Notifications/Index', [
            'items'   => $notifications,
            'counts'  => $counts,
            'filters' => $request->only(['filter']),
        ]);
    }

    public function markRead(Request $request, SystemNotification $notification)
    {
        abort_unless($notification->notifiable_id === $request->user()->id, 403);
        $notification->markAsRead();
        return back();
    }

    public function markAllRead(Request $request)
    {
        $user = $request->user();
        SystemNotification::where('notifiable_id', $user->id)
            ->where('notifiable_type', \App\Models\User::class)
            ->whereNull('read_at')
            ->update(['read_at' => now(), 'is_read' => true]);

        return back()->with('success', 'All notifications marked as read.');
    }
}
