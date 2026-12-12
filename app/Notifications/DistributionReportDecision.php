<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class DistributionReportDecision extends Notification
{
    use Queueable;

    protected string $distributionId;
    protected string $distributionTitle;
    protected string $status;
    protected ?string $note;

    public function __construct(
        string $distributionId,
        string $distributionTitle,
        string $status,
        ?string $note = null
    ) {
        $this->distributionId = $distributionId;
        $this->distributionTitle = $distributionTitle;
        $this->status = $status;
        $this->note = $note;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        if ($this->status === 'approved') {
            $title = 'Laporan Penyaluran Disetujui';

            $message = 'Laporan penyaluran "' .
                $this->distributionTitle .
                '" telah disetujui oleh Superadmin.';

        } else {
            $title = 'Revisi Laporan Penyaluran Diperlukan';

            $message = 'Laporan penyaluran "' .
                $this->distributionTitle .
                '" perlu direvisi. Catatan: ' .
                $this->note;
        }

        return [
            'title' => $title,
            'message' => $message,
            'distribution_id' => $this->distributionId,
            'distribution_title' => $this->distributionTitle,
            'status' => $this->status,
            'note' => $this->note,
            'url' => route(
                'admin.distributions.show',
                $this->distributionId
            ),
        ];
    }
}
