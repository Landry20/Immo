<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PasswordResetRequest extends Notification
{
    use Queueable;

    public $user;

    /**
     * Create a new notification instance.
     */
    public function __construct($user)
    {
        $this->user = $user;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'password_reset_request',
            'title' => 'Demande de réinitialisation',
            'message' => "L'utilisateur {$this->user->nom_complet} ({$this->user->email}) a demandé une réinitialisation de son mot de passe.",
            'user_id' => $this->user->id,
            'user_email' => $this->user->email,
        ];
    }
}
