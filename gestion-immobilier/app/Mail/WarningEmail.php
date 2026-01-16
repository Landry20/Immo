<?php

namespace App\Mail;

use App\Models\Immobiliere;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class WarningEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $immobiliere;
    public $type;

    /**
     * Create a new message instance.
     */
    public function __construct(Immobiliere $immobiliere, $type = 'general_warning')
    {
        $this->immobiliere = $immobiliere;
        $this->type = $type;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'AVERTISSEMENT DE SÉCURITÉ - ' . config('app.name'),
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.warning', // We need to create this view or use a generic one
            with: [
                'nom' => $this->immobiliere->nom,
                'message_body' => $this->getMessageBody(),
            ]
        );
    }

    private function getMessageBody()
    {
        switch ($this->type) {
            case 'payment_due':
                return "Nous avons constaté un retard de paiement sur votre compte. Veuillez régulariser votre situation sous 48h pour éviter une suspension de service.";
            case 'security_breach':
                return "Une activité suspecte a été détectée sur votre instance. Veuillez changer vos mots de passe immédiatement.";
            case 'general_warning':
            default:
                return "Ceci est un avertissement concernant l'utilisation de votre instance. Veuillez contacter le support pour plus d'informations.";
        }
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
