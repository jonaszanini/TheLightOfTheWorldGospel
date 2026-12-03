<?php

namespace App\Notifications;

use App\Models\LeadMagnet;
use App\Models\NewsletterSubscriber;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\URL;

class FreeColoringPackNotification extends Notification
{
    public function __construct(
        private readonly LeadMagnet $leadMagnet,
        private readonly NewsletterSubscriber $subscriber,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = URL::temporarySignedRoute(
            'lead-magnet.download',
            now()->addMinutes(30),
            ['slug' => $this->leadMagnet->slug, 'email' => $this->subscriber->email],
        );

        return (new MailMessage)
            ->subject('Your free 5-page coloring pack')
            ->greeting('Hello,')
            ->line('Thank you for joining the waitlist. Here is your free 5-page coloring pack for adults to print for children.')
            ->action('Download pack', $url)
            ->line('This link expires in 30 minutes. You can request a new one from the join page.')
            ->line('We do not add you to a marketing list.');
    }
}
