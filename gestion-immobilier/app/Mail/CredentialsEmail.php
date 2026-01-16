<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class CredentialsEmail extends Mailable
{
    use Queueable, SerializesModels;

    public $userName;
    public $email;
    public $password;
    public $companyName;
    public $type; // 'new_account' or 'password_reset'

    /**
     * Create a new message instance.
     */
    public function __construct($userName, $email, $password, $companyName = 'System Core', $type = 'new_account')
    {
        $this->userName = $userName;
        $this->email = $email;
        $this->password = $password;
        $this->companyName = $companyName;
        $this->type = $type;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subject = $this->type === 'password_reset' 
            ? "Réinitialisation de votre mot de passe - {$this->companyName}"
            : "Vos accès à la plateforme - {$this->companyName}";

        return new Envelope(
            subject: $subject,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.credentials',
        );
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
