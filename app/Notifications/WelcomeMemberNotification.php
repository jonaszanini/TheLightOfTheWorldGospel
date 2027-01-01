<?php

namespace App\Notifications;

use App\Support\I18n;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class WelcomeMemberNotification extends Notification
{
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject(I18n::t('legal.notifications.welcome_member.subject'))
            ->greeting(I18n::t('legal.notifications.welcome_member.greeting', ['name' => $notifiable->name]))
            ->line(I18n::t('legal.notifications.welcome_member.line_1'));
    }
}
