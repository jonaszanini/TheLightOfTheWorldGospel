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
            now()->addDays(7),
            ['slug' => $this->leadMagnet->slug, 'email' => $this->subscriber->email],
        );

        return (new MailMessage)
            ->subject('Your free 5-page coloring pack')
            ->greeting('Hello,')
            ->line('Here is your free 5-page coloring pack, as you asked for on our website.')
            ->action('Download pack', $url)
            ->line('This link stays valid for 7 days.')
            ->line('You asked only for this pack. We will not send anything else unless you separately opt in later.');
    }
}
