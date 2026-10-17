<?php

namespace App\Notifications;

use App\Models\Membership;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class MembershipInvitationNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Membership $membership
    ) {
    }

    public function via(object $notifiable): array
    {
        return ["mail"];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = rtrim(env("FRONTEND_ADMIN_URL", "http://admin.bindora.test:3000"), "/")
            . "/accept-invitation?token=" . $this->membership->invitation_token;

        $organizationName = $this->membership->organization->name;

        return (new MailMessage())
            ->subject("Invitation a rejoindre {$organizationName} sur Bindora")
            ->greeting("Bonjour,")
            ->line("Vous avez ete invite a rejoindre {$organizationName} sur Bindora.")
            ->action("Accepter l invitation", $url)
            ->line("Ce lien expire le " . $this->membership->invitation_expires_at->format("d/m/Y a H:i") . ".");
    }
}
