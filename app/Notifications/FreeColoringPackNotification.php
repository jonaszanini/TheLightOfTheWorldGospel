<?php

namespace App\Notifications;

use App\Models\LeadMagnet;
use App\Models\NewsletterSubscriber;
use App\Support\I18n;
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
            ->subject(I18n::t('legal.notifications.coloring_pack.subject'))
            ->greeting(I18n::t('legal.notifications.coloring_pack.greeting'))
            ->line(I18n::t('legal.notifications.coloring_pack.line_1'))
            ->action(I18n::t('legal.notifications.coloring_pack.action'), $url)
            ->line(I18n::t('legal.notifications.coloring_pack.line_2'))
            ->line(I18n::t('legal.notifications.coloring_pack.line_3'));
    }
}
