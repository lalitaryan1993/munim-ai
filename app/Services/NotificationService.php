<?php

namespace App\Services;

use App\Models\SystemNotification;
use App\Models\User;

class NotificationService
{
    public static function notify(int $userId, int $companyId, array $payload): void
    {
        SystemNotification::create([
            'company_id'      => $companyId,
            'notifiable_type' => User::class,
            'notifiable_id'   => $userId,
            'type'            => $payload['type']         ?? 'info',
            'module'          => $payload['module']       ?? null,
            'title'           => $payload['title'],
            'message'         => $payload['message'],
            'action_url'      => $payload['action_url']   ?? null,
            'action_label'    => $payload['action_label'] ?? null,
        ]);
    }

    public static function notifyRole(int $companyId, array|string $roles, array $payload): void
    {
        User::where('company_id', $companyId)
            ->whereHas('roles', fn ($q) => $q->whereIn('name', (array) $roles))
            ->pluck('id')
            ->each(fn ($id) => static::notify($id, $companyId, $payload));
    }
}
