<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;

class PermissionGranted extends Notification implements ShouldBroadcast
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public $newPermissions;

    /**
     * Create a new notification instance.
     *
     * @param array $newPermissions
     */
    public function __construct(array $newPermissions)
    {
        $this->newPermissions = $newPermissions;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'broadcast'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        $count = count($this->newPermissions);
        $title = $count > 0 ? 'Mise à jour des accès' : 'Accès révoqués';
        $message = $count > 0 
            ? "Vos permissions ont été mises à jour." 
            : "Tous vos accès ont été révoqués.";

        return [
            'title' => $title,
            'message' => $message,
            'permissions' => $this->newPermissions,
        ];
    }

    /**
     * Get the broadcastable representation of the notification.
     */
    public function toBroadcast(object $notifiable): \Illuminate\Notifications\Messages\BroadcastMessage
    {
        $count = count($this->newPermissions);
        $title = $count > 0 ? 'Mise à jour des accès' : 'Accès révoqués';
        $message = $count > 0 
            ? "Vos permissions ont été mises à jour. Vous avez maintenant accès à $count module(s)." 
            : "Tous vos accès spéciaux ont été révoqués par l'administrateur.";

        return new \Illuminate\Notifications\Messages\BroadcastMessage([
            'title' => $title,
            'message' => $message,
            'permissions' => $this->newPermissions,
        ]);
    }
}
