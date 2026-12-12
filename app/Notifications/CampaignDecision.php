<?php

namespace App\Notifications;

use App\Models\Campaign;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class CampaignDecision extends Notification
{
    use Queueable;

    protected Campaign $campaign;
    protected bool $approved;
    protected ?string $rejectionReason;

    public function __construct(
        Campaign $campaign,
        bool $approved,
        ?string $rejectionReason = null
    ) {
        $this->campaign = $campaign;
        $this->approved = $approved;
        $this->rejectionReason = $rejectionReason;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        if ($this->approved) {
            $title = 'Program Disetujui';
            $message = 'Program "' . $this->campaign->title .
                '" telah disetujui dan dipublikasikan oleh Superadmin.';
            $status = 'published';
        } else {
            $title = 'Program Ditolak';
            $message = 'Program "' . $this->campaign->title .
                '" ditolak oleh Superadmin. Alasan: ' .
                $this->rejectionReason;
            $status = 'rejected';
        }

        return [
            'title' => $title,
            'message' => $message,
            'campaign_id' => $this->campaign->id,
            'campaign_title' => $this->campaign->title,
            'status' => $status,
            'rejection_reason' => $this->rejectionReason,
            'url' => route(
                'admin.campaigns.show',
                $this->campaign->id
            ),
        ];
    }
}
