<?php

namespace App\Notifications;

use App\Models\Campaign;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class CampaignSubmitted extends Notification
{
    use Queueable;

    protected Campaign $campaign;

    public function __construct(Campaign $campaign)
    {
        $this->campaign = $campaign;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Pengajuan Program Baru',
            'message' => 'Admin telah mengajukan program "' .
                $this->campaign->title .
                '" dan menunggu persetujuan Superadmin.',

            'campaign_id' => $this->campaign->id,
            'campaign_title' => $this->campaign->title,
            'status' => 'pending_approval',
            'url' => route(
                'superadmin.campaigns.show',
                $this->campaign->id
            ),
        ];
    }
}
