<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class TestNotification extends Mailable
{
    public function __construct(public string $companyName) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: '[' . $this->companyName . '] Test Notification from Munim AI');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.test-notification');
    }
}
