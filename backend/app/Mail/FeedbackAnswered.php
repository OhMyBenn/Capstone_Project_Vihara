<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class FeedbackAnswered extends Mailable
{
    public function __construct(public string $feedbackText, public string $answer) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Balasan atas kritik dan saran Anda');
    }

    public function content(): Content
    {
        return new Content(view: 'mail.feedback-answered');
    }
}