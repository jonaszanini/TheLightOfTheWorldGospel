<?php

namespace App\Notifications;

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
            ->subject('Welcome to The Light of the World')
            ->greeting('Hello '.$notifiable->name.',')
            ->line('Thank you for creating an adult account. Membership content arrives in a future update.')
            ->line('This is a placeholder message. Production email is not enabled yet.');
    }
}
