<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class VerifyFeedbackEmail extends Mailable
{
    public function __construct(public string $link) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Verifikasi email untuk balasan pengurus');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.verify-feedback');
    }
}