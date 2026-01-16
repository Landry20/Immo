<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AgencyWarningNotification extends Notification
{
    use Queueable;

    public $message;
    public $type;

    /**
     * Create a new notification instance.
     */
    public function __construct($type)
    {
        $this->type = $type;
        $this->message = $this->getMessageBody($type);
    }

    private function getMessageBody($type)
    {
        switch ($type) {
            case 'critical_breach':
                return "URGENT : Suspension de service imminente sous 72h pour non-conformité.";
            case 'simple_alert':
                return "Rappel : Message important concernant votre compte.";
            case 'payment_due':
                return "Retard de paiement détecté. Veuillez régulariser.";
            case 'security_breach':
                return "Activité suspecte détectée. Vérifiez votre sécurité.";
            case 'general_warning':
            default:
                return "Avertissement administrateur reçu.";
        }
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
            'title' => 'Avertissement Système',
            'message' => $this->message,
            'type' => 'warning', // used for icon/color in frontend
            'action_url' => '/settings/profile' // Where user can check details
        ];
    }
}
